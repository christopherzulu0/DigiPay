import { NextResponse } from 'next/server'
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

// GET: Fetch user's contributions
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const contributions = await prisma.contribution.findMany({
      where: {
        userId: parseInt(session.user.id),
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
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const body = await request.json()
    const { amount, paymentMethod, category, goalId } = body

    // Validate the goal exists if goalId is provided
    if (goalId) {
      const goal = await prisma.contributionGoal.findUnique({
        where: {
          id: parseInt(goalId),
          userId: parseInt(session.user.id) // Ensure the goal belongs to the user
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
        userId: parseInt(session.user.id),
        amount: parseFloat(amount),
        transactionTypeId: 1, // Assuming 1 is for contributions
        referenceNumber: `CONT-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      }
    })

    // Then create the contribution with the transaction and optional goal
    const contribution = await prisma.contribution.create({
      data: {
        userId: parseInt(session.user.id),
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