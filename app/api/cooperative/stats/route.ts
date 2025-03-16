import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user and their cooperative membership
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      include: {
        memberships: {
          include: {
            cooperative: true
          }
        }
      }
    });

    if (!user || user.memberships.length === 0) {
      return NextResponse.json({ error: 'No cooperative membership found' }, { status: 404 });
    }

    // Get the first cooperative (assuming user is member of one cooperative)
    const cooperative = user.memberships[0].cooperative;

    // Get current date and last month's date
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    // Get total members
    const totalMembers = await prisma.cooperativeMember.count({
      where: {
        cooperativeId: cooperative.id,
        status: 'APPROVED'
      }
    });

    // Get last month's member count for growth calculation
    const lastMonthMembers = await prisma.cooperativeMember.count({
      where: {
        cooperativeId: cooperative.id,
        status: 'APPROVED',
        joinedDate: {
          lt: lastMonth
        }
      }
    });

    // Get total contributions
    const totalContributions = await prisma.contribution.aggregate({
      where: {
        cooperativeId: cooperative.id,
        status: 'Approved'
      },
      _sum: {
        amount: true
      }
    });

    // Get last month's contributions
    const lastMonthContributions = await prisma.contribution.aggregate({
      where: {
        cooperativeId: cooperative.id,
        status: 'APPROVED',
        contributionDate: {
          lt: lastMonth
        }
      },
      _sum: {
        amount: true
      }
    });

    // Get active loans
    const activeLoans = await prisma.loanApplication.count({
      where: {
        cooperativeId: cooperative.id,
        status: 'APPROVED'
      }
    });

    // Get last month's active loans
    const lastMonthLoans = await prisma.loanApplication.count({
      where: {
        cooperativeId: cooperative.id,
        status: 'APPROVED',
        applicationDate: {
          lt: lastMonth
        }
      }
    });

    // Calculate growth percentages
    const memberGrowth = lastMonthMembers > 0 
      ? ((totalMembers - lastMonthMembers) / lastMonthMembers) * 100 
      : 0;

    const contributionGrowth = lastMonthContributions._sum.amount 
      ? ((totalContributions._sum.amount! - lastMonthContributions._sum.amount) / lastMonthContributions._sum.amount) * 100 
      : 0;

    const loanGrowth = lastMonthLoans > 0 
      ? ((activeLoans - lastMonthLoans) / lastMonthLoans) * 100 
      : 0;

    return NextResponse.json({
      totalMembers,
      totalContributions: totalContributions._sum.amount || 0,
      activeLoans,
      monthlyContribution: cooperative.monthlyContribution,
      memberGrowth,
      contributionGrowth,
      loanGrowth
    });

  } catch (error) {
    console.error('Error fetching cooperative stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cooperative statistics' },
      { status: 500 }
    );
  }
} 