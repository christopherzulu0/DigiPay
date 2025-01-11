import { NextResponse } from 'next/server';
import { differenceInMonths, subMonths } from 'date-fns';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';

export async function GET(request: Request) {
  try {
    // Get session
    const session = await auth();
    console.log('Session:', session); // Debugging: Log the session

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user from the database
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
      },
    });
    console.log('User:', user); // Debugging: Log the user

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch approved contributions for the user
    const contributions = await prisma.contribution.findMany({
      where: {
        userId: user?.id,
        status: 'Approved',
      },
      orderBy: {
        contributionDate: 'asc',
      },
    });
    console.log('Contributions:', contributions); // Debugging: Log contributions

    // Base credit score starts at 0
    let creditScore = 0;

    // If no contributions, set score to 0 and return
    if (contributions.length === 0) {
      await prisma.creditRating.upsert({
        where: { userId: user?.id },
        update: {
          score: creditScore,
          ratingLevel: 'No History',
          contributionScore: true,
          lastUpdated: new Date(),
        },
        create: {
          userId: user?.id,
          score: creditScore,
          ratingLevel: 'No History',
          contributionScore: true,
        },
      });

      return NextResponse.json({
        score: creditScore,
        status: 'No History',
        lastUpdated: new Date(),
      });
    }

    // 1. Payment History Length (max 100 points)
    const firstContribution = contributions[0];
    const historyLength = differenceInMonths(new Date(), new Date(firstContribution.contributionDate));
    creditScore += Math.min(100, historyLength * 2);

    // 2. Contribution Consistency (max 200 points)
    const last6Months = subMonths(new Date(), 6);
    const recentContributions = contributions.filter(
        (c) => new Date(c.contributionDate) >= last6Months
    );
    const monthlyConsistency = (recentContributions.length / 6) * 200;
    creditScore += monthlyConsistency;

    // 3. Goal Achievement (max 200 points)
    const goals = await prisma.contributionGoal.findMany({
      where: {
        userId: user?.id,
      },
      include: {
        contributions: {
          where: {
            status: 'Approved',
          },
        },
      },
    });
    console.log('Goals:', goals); // Debugging: Log goals

    let goalPoints = 0;
    goals.forEach((goal) => {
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

    // Additional details for debugging
    const details = {
      historyLength,
      monthlyConsistency: (monthlyConsistency / 200) * 100,
      goalAchievement: (goalPoints / 200) * 100,
      contributionAmount: (amountPoints / 200) * 100,
    };

    // Save the credit score history
    await prisma.creditScoreHistory.create({
      data: {
        userId: user?.id,
        score: creditScore,
        status,
        details,
      },
    });

    // Update the credit rating
    await prisma.creditRating.upsert({
      where: {
        userId: user?.id,
      },
      update: {
        score: creditScore,
        ratingLevel: status,
        contributionScore: true,
        lastUpdated: new Date(),
      },
      create: {
        userId: user?.id,
        score: creditScore,
        ratingLevel: status,
        contributionScore: true,
      },
    });

    // Return the final credit score and details
    return NextResponse.json({
      score: creditScore,
      status,
      details,
      lastUpdated: new Date(),
    });
  } catch (error) {
    console.error('Error calculating credit score:', error); // Debugging: Log the error
    return NextResponse.json(
        { error: 'Failed to calculate credit score' },
        { status: 500 }
    );
  }
}