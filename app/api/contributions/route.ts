import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { prisma } from "@/lib/prisma"

// GET: Fetch user's contributions
export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in contributions GET:', token);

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
      include: {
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

      },
      orderBy: {
        contributionDate: 'desc'
      }
    })

    return NextResponse.json(contributions)
  } catch (error) {
    console.error('Error fetching contributions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contributions' },
      { status: 500 }
    )
  }
}

// POST: Create new contribution
export async function POST(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in contributions POST:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json()
    const { amount, paymentMethod, category, goalId,nextPayment } = body

    // First, ensure the transaction type exists
    let transactionType = await prisma.transactionType.findFirst({
      where: {
        name: 'CONTRIBUTION'
      }
    });

    if (!transactionType) {
      transactionType = await prisma.transactionType.create({
        data: {
          name: 'CONTRIBUTION'
        }
      });
    }


     
    // Validate the goal exists if goalId is provided
    if (goalId) {
      const goal = await prisma.contributionGoal.findUnique({
        where: {
          id: parseInt(goalId),
          userId: userId
        }
      })

      if (!goal) {
        return NextResponse.json(
          { error: 'Invalid goal selected' },
          { status: 400 }
        )
      }
    }

    // Create the transaction first
    const transaction = await prisma.accountTransaction.create({
      data: {
        userId: userId,
        amount: parseFloat(amount),
        transactionTypeId: transactionType.id,
        referenceNumber: `CONT-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      }
    })

    // Then create the contribution with the transaction and optional goal
    const contribution = await prisma.contribution.create({
      data: {
        userId: userId,
        amount: parseFloat(amount),
        paymentMethod,
        nextPayment, // Add the Unix timestamp for next payment
        status: 'PENDING',
        notes: `${category} contribution`,
        transactionId: transaction.id,
        ...(goalId ? { goalId: parseInt(goalId) } : {})
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        accountTransaction: true,
        goal: {
          select: {
            id: true,
            category: true,
            targetAmount: true,
            endDate: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: contribution
    })
  } catch (error) {
    console.error('Error creating contribution:', error)
    return NextResponse.json(
      { error: 'Failed to create contribution' },
      { status: 500 }
    )
  }
} 