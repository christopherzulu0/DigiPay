import { NextResponse } from 'next/server';

import {auth} from '@clerk/nextjs/server'
import prisma from '@/lib/prisma';



export async function GET() {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const contributions = await prisma.contribution.findMany({
      where: {
        userId: user?.id
      },
      include: {
        accountTransaction: {
          select: {
            referenceNumber: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        allocations: true,
        goal: true
      },
      orderBy: {
        contributionDate: 'desc'
      }
    });

    console.log('Fetched contributions:', contributions);

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Error fetching contributions:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch contributions',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { amount, paymentMethod, goalId } = body;

    // Validate the amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // Create a reference number
    const referenceNumber = `CONT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create contribution and transaction in a single transaction
    const contribution = await prisma.$transaction(async (tx) => {
      // First, get or create the transaction type for contributions
      const transactionType = await tx.transactionType.upsert({
        where: { name: 'CONTRIBUTION' },
        update: {},
        create: { name: 'CONTRIBUTION' }
      });

      // Create the transaction
      const transaction = await tx.accountTransaction.create({
        data: {
          userId: user?.id,
          amount: parsedAmount,
          transactionTypeId: transactionType.id,
          referenceNumber
        }
      });

      // Create the contribution
      return tx.contribution.create({
        data: {
          userId: user?.id,
          amount: parsedAmount,
          paymentMethod,
          goalId: goalId ? parseInt(goalId) : undefined,
          status: 'Pending',
          contributionDate: new Date(),
          transactionId: transaction.id
        },
        include: {
          accountTransaction: {
            select: {
              referenceNumber: true
            }
          },
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });
    });

    console.log('Created contribution:', contribution);
    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error creating contribution:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create contribution',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    //Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user is admin
    if (user?.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await request.json();
    const { id, status, notes, nextPaymentDate, nextPaymentAmount, tags } = body;

    if (!id) {
      return NextResponse.json({ error: 'Contribution ID is required' }, { status: 400 });
    }

    const contribution = await prisma.contribution.update({
      where: { id: parseInt(id) },
      data: {
        status: status || undefined,
        notes: notes || undefined,
        nextPaymentDate: nextPaymentDate ? new Date(nextPaymentDate) : undefined,
        nextPaymentAmount: nextPaymentAmount ? parseFloat(nextPaymentAmount) : undefined,
        tags: tags || null,
        ...(status === 'APPROVED' ? {
          approvedById: user?.id,
          approvedAt: new Date()
        } : {})
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
          }
        },
        accountTransaction: true,
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        goal: {
          select: {
            id: true,
            category: true,
            targetAmount: true,
            endDate: true
          }
        }
      }
    });

    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error updating contribution:', error);
    return NextResponse.json(
      { error: 'Failed to update contribution' },
      { status: 500 }
    );
  }
}