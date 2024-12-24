import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET: Fetch all contributions (for admin)
export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id || token.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    const contributions = await prisma.contribution.findMany({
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

// GET: Fetch contributions for the logged-in user
export async function GET_USER_CONTRIBUTIONS(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const contributions = await prisma.contribution.findMany({
      where: {
        userId: token.id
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

// PUT: Update contribution
export async function PUT(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id || token.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    const body = await request.json()
    const { id, status, notes, nextPaymentDate, nextPaymentAmount, tags } = body

    if (!id) {
      return NextResponse.json({ error: 'Contribution ID is required' }, { status: 400 })
    }

    const updateData: any = {}

    if (status) updateData.status = status
    if (notes) updateData.notes = notes
    if (nextPaymentDate) updateData.nextPayment = new Date(nextPaymentDate).getTime()
    if (nextPaymentAmount) updateData.monthlyContribution = parseFloat(nextPaymentAmount)
    if (tags) updateData.tags = tags

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid update data provided' }, { status: 400 })
    }

    const contribution = await prisma.contribution.update({
      where: { id: parseInt(id) },
      data: updateData,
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
    })

    return NextResponse.json(contribution)
  } catch (error) {
    console.error('Error updating contribution:', error)
    return NextResponse.json(
      { error: 'Failed to update contribution' },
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

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json()
    const { amount, paymentMethod, category, goalId } = body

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
        status: 'PENDING',
        notes: `${category} contribution`,
        transactionId: transaction.id,
        ...(goalId ? { goalId: parseInt(goalId) } : {})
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
