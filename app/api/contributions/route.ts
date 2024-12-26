import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getToken } from 'next-auth/jwt';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const contributions = await prisma.contribution.findMany({
      where: {
        userId: parseInt(session.user.id)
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
        allocations: true, // Include the allocations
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
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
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
          userId: parseInt(session.user.id),
          amount: parsedAmount,
          transactionTypeId: transactionType.id,
          referenceNumber
        }
      });

      // Create the contribution
      return tx.contribution.create({
        data: {
          userId: parseInt(session.user.id),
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id || token.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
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
        tags: tags || undefined,
        ...(status === 'APPROVED' ? {
          approvedById: parseInt(token.id),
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

