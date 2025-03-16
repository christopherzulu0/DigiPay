import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> | { userId: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const userId = resolvedParams.userId;
    
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user from the database
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true, role: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Parse the requested user ID
    const requestedUserId = parseInt(userId);
    if (isNaN(requestedUserId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    // Only allow users to access their own data or admins to access any data
    if (user.id !== requestedUserId && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get the user's cooperative memberships
    const cooperativeMemberships = await prisma.cooperativeMember.findMany({
      where: {
        userId: requestedUserId,
        status: 'APPROVED'
      },
      include: {
        cooperative: true
      }
    });

    // Get the user's contributions
    const contributions = await prisma.contribution.findMany({
      where: {
        userId: requestedUserId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate total contribution amount
    const totalContribution = contributions.reduce(
      (sum, contribution) => sum + contribution.amount,
      0
    );

    // Get the user's loans
    const loans = await prisma.loan.findMany({
      where: {
        userId: requestedUserId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Calculate total loan amount
    const totalLoanAmount = loans.reduce(
      (sum, loan) => sum + loan.amount,
      0
    );

    // Calculate total repaid amount
    const totalRepaidAmount = loans.reduce(
      (sum, loan) => sum + (loan.repaidAmount || 0),
      0
    );

    // Calculate outstanding loan amount
    const outstandingLoanAmount = totalLoanAmount - totalRepaidAmount;

    return NextResponse.json({
      cooperativeMemberships,
      contributions,
      totalContribution,
      loans,
      totalLoanAmount,
      totalRepaidAmount,
      outstandingLoanAmount
    });
  } catch (error) {
    console.error('Error fetching member contribution info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch member contribution info' },
      { status: 500 }
    );
  }
}