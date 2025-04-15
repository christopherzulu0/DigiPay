import { NextResponse } from 'next/server';

import {auth} from '@clerk/nextjs/server'
import prisma from '@/lib/prisma';
import { Cooperative, CooperativeMember, User } from '@prisma/client';

type UserWithCooperatives = User & {
  memberships: (CooperativeMember & {
    cooperative: Cooperative;
  })[];
};

export async function GET() {
  try {
    // Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user with their cooperative memberships
    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId
      },
      include: {
        memberships: {
          include: {
            cooperative: true
          }
        }
      }
    }) as UserWithCooperatives | null;

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get all cooperatives the user is a member of
    const userCooperatives = user.memberships.map(membership => membership.cooperative);

    if (userCooperatives.length === 0) {
      return NextResponse.json({ error: "User is not a member of any cooperative" }, { status: 404 });
    }

    // Fetch contributions for the user in all their cooperatives
    const contributions = await prisma.contribution.findMany({
      where: {
        userId: user.id,
        cooperativeId: {
          in: userCooperatives.map(coop => coop.id)
        }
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
        goal: true,
        cooperative: {
          select: {
            name: true
          }
        }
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
    // Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user with their cooperative memberships
    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId
      },
     
      include: {
  
        memberships: {
          include: {
            cooperative: true
          }
        }
      },
      
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get the user's primary cooperative
    const primaryCooperative = user.memberships[0]?.cooperative;
    if (!primaryCooperative) {
      return NextResponse.json({ error: "User is not a member of any cooperative" }, { status: 404 });
    }

    // Get request body
    const body = await request.json();
    const { amount, paymentMethod, category, status } = body;

    // Validate the amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // Create a reference number
    const referenceNumber = `CONT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create the transaction first
    const transactionType = await prisma.transactionType.upsert({
      where: { name: 'CONTRIBUTION' },
      update: {},
      create: { name: 'CONTRIBUTION' }
    });

    // Create the Transaction record
    const transaction = await prisma.transaction.create({
      data: {
        id: referenceNumber,
        referenceNumber,
        amount: parsedAmount,
        status: 'PENDING',
        type: paymentMethod
      }
    });

    // Now create the contribution first
    const newContribution = await prisma.contribution.create({
      data: {
        userId: user?.id,
        cooperativeId: primaryCooperative.id,
        amount: parsedAmount,
        paymentMethod,
        status: status || 'PENDING',
        contributionDate: new Date(),
        transactionId: transaction.id,
        accountTransaction: {
          create: {
            userId: user?.id,
            amount: parsedAmount,
            transactionTypeId: transactionType.id,
            referenceNumber
          }
        }
      },
      include: {
        accountTransaction: true
      }
    });

    console.log('Contribution created with accountTransaction:', newContribution);

    return NextResponse.json(newContribution);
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
    // Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get request body
    const body = await request.json();
    const { id, status } = body;

    if (!id) {
      return NextResponse.json({ error: 'Contribution ID is required' }, { status: 400 });
    }

    // Update the contribution status
    const contribution = await prisma.contribution.update({
      where: { id: parseInt(id) },
      data: {
        status: status || 'PENDING',
        ...(status === 'Approved' ? {
          approvedById: user?.id,
          approvedAt: new Date()
        } : {})
      },
      include: {
        accountTransaction: {
          select: {
            referenceNumber: true
          }
        }
      }
    });

    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error updating contribution:', error);
    return NextResponse.json(
      { 
        error: 'Failed to update contribution',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}