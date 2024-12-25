import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';
import { differenceInMonths, subMonths } from 'date-fns';

export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;

    // Get all approved contributions for the user
    const contributions = await prisma.contribution.findMany({
      where: {
        userId: userId,
        status: 'Approved'
      },
      orderBy: {
        contributionDate: 'asc'
      }
    });

    // Base score starts at 300
    let creditScore = 300;

    if (contributions.length === 0) {
      // Create or update credit rating for new users
      await prisma.creditRating.upsert({
        where: { userId: userId },
        update: {
          score: creditScore,
          ratingLevel: 'No History',
          contributionScore: true,
          lastUpdated: new Date()
        },
        create: {
          userId: userId,
          score: creditScore,
          ratingLevel: 'No History',
          contributionScore: true
        }
      });

      return NextResponse.json({ 
        score: creditScore,
        status: 'No History',
        lastUpdated: new Date()
      });
    }

    // 1. Payment History Length (max 100 points)
    const firstContribution = contributions[0];
    const historyLength = differenceInMonths(new Date(), new Date(firstContribution.contributionDate));
    creditScore += Math.min(100, historyLength * 2);

    // 2. Contribution Consistency (max 200 points)
    const last6Months = subMonths(new Date(), 6);
    const recentContributions = contributions.filter(c => 
      new Date(c.contributionDate) >= last6Months
    );
    const monthlyConsistency = (recentContributions.length / 6) * 200;
    creditScore += monthlyConsistency;

    // 3. Goal Achievement (max 200 points)
    const goals = await prisma.contributionGoal.findMany({
      where: {
        userId: userId
      },
      include: {
        contributions: {
          where: {
            status: 'Approved'
          }
        }
      }
    });

    let goalPoints = 0;
    goals.forEach(goal => {
      const totalContributed = goal.contributions.reduce((sum, c) => sum + c.amount, 0);
      const achievementPercentage = (totalContributed / goal.targetAmount) * 100;
      goalPoints += Math.min(50, achievementPercentage / 2); // Max 50 points per goal
    });
    creditScore += Math.min(200, goalPoints);

    // 4. Total Contribution Amount (max 200 points)
    const totalContributed = contributions.reduce((sum, c) => sum + c.amount, 0);
    const amountPoints = Math.min(200, (totalContributed / 10000) * 100);
    creditScore += amountPoints;

    // Cap the maximum score at 1000
    creditScore = Math.min(1000, Math.round(creditScore));

    // Determine credit status
    let status = 'Very Poor';
    if (creditScore >= 800) status = 'Excellent';
    else if (creditScore >= 700) status = 'Good';
    else if (creditScore >= 600) status = 'Fair';
    else if (creditScore >= 500) status = 'Poor';

    const details = {
      historyLength,
      monthlyConsistency: (monthlyConsistency / 200) * 100,
      goalAchievement: (goalPoints / 200) * 100,
      contributionAmount: (amountPoints / 200) * 100
    };

    // Save the credit score history
    await prisma.creditScoreHistory.create({
      data: {
        userId,
        score: creditScore,
        status,
        details
      }
    });

    // Update the credit rating
    await prisma.creditRating.upsert({
      where: {
        userId: userId
      },
      update: {
        score: creditScore,
        ratingLevel: status,
        contributionScore: true,
        lastUpdated: new Date()
      },
      create: {
        userId: userId,
        score: creditScore,
        ratingLevel: status,
        contributionScore: true
      }
    });

    return NextResponse.json({
      score: creditScore,
      status,
      details,
      lastUpdated: new Date()
    });

  } catch (error) {
    console.error('Error calculating credit score:', error);
    return NextResponse.json(
      { error: 'Failed to calculate credit score' },
      { status: 500 }
    );
  }
} 