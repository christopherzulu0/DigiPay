import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';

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
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const contributions = await prisma.contribution.findMany({
      where: {
        userId: userId
      },
      select: {
        id: true,
        amount: true,
        contributionDate: true,
        paymentMethod: true,
        nextPaymentDate: true,
        nextPaymentAmount: true,
        status: true,
        notes: true,
        tags: true,
        goal: {
          select: {
            targetAmount: true,
            endDate: true,
            category: true
          }
        },
        accountTransaction: {
          select: {
            referenceNumber: true
          }
        }
      },
      orderBy: {
        contributionDate: 'desc'
      }
    });

    return NextResponse.json(contributions);
  } catch (error) {
    console.error('Error fetching contributions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contributions' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json();
    const { amount, paymentMethod, nextPaymentDate, nextPaymentAmount, goalId } = body;

    // Validate required fields
    if (!amount || !paymentMethod) {
      return NextResponse.json(
        { error: 'Amount and payment method are required' },
        { status: 400 }
      );
    }

    // Validate amount is a valid number
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount provided' },
        { status: 400 }
      );
    }

    // Ensure the TransactionType exists
    let transactionType = await prisma.transactionType.findUnique({
      where: { name: 'CONTRIBUTION' },
    });

    if (!transactionType) {
      transactionType = await prisma.transactionType.create({
        data: { name: 'CONTRIBUTION' },
      });
    }

    // Create the contribution with transaction in a single operation
    const contribution = await prisma.contribution.create({
      data: {
        amount: parsedAmount,
        paymentMethod,
        nextPaymentDate: nextPaymentDate ? new Date(nextPaymentDate) : null,
        nextPaymentAmount: nextPaymentAmount ? parseFloat(nextPaymentAmount) : null,
        status: 'PENDING',
        user: {
          connect: { id: userId }
        },
        goal: goalId ? {
          connect: { id: parseInt(goalId) }
        } : undefined,
        accountTransaction: {
          create: {
            amount: parsedAmount,
            transactionType: {
              connect: { id: transactionType.id }
            },
            user: {
              connect: { id: userId }
            },
            referenceNumber: `CONT-${Date.now()}-${Math.random().toString(36).substring(7)}`
          }
        }
      },
      include: {
        goal: true,
        accountTransaction: true
      }
    });

    return NextResponse.json(contribution);
  } catch (error) {
    console.error('Error creating contribution:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to create contribution';
    return NextResponse.json(
      { error: errorMessage },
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

