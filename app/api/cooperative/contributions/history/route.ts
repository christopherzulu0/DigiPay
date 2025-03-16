import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { NextRequest } from "next/server"

interface TransformedContribution {
  id: number
  userId: number
  amount: number
  date: string
  type: string
  status: string
  notes: string | null
  paymentMethod: string
  user: {
    id: number
    memberId: string
    firstName: string
    lastName: string
    email: string
    role: string
  }
}

type PrismaContribution = {
  id: number
  userId: number
  amount: number
  contributionDate: Date
  type: string | null
  status: string
  description: string | null
  paymentMethod: string
  user: {
    id: number
    memberId: string
    firstName: string
    lastName: string
    email: string
    role: string
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { 
            cooperativeId: true,
            role: true
          }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found or membership not approved" }, { status: 404 })
    }

    const { cooperativeId, role } = user.cooperatives[0]
    const isAdminOrApprover = role === 'ADMIN' || role === 'GROUP_ADMIN'

    // Get contributions based on user's role and cooperative
    const contributions = await prisma.contribution.findMany({
      where: {
        cooperativeId,
        ...(isAdminOrApprover ? {} : { userId: user.id }), // If not admin, only show user's contributions
        status: "Approved"
      },
      orderBy: {
        contributionDate: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            memberId: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          }
        }
      },
    })

    // Transform the data to match the expected format
    const transformedContributions = contributions.map((contribution) => ({
      id: contribution.id,
      userId: contribution.userId,
      amount: contribution.amount,
      date: contribution.contributionDate.toISOString(),
      type: contribution.paymentMethod,
      status: contribution.status,
      notes: contribution.notes,
      paymentMethod: contribution.paymentMethod,
      user: contribution.user
    }))

    // Calculate statistics
    const stats = {
      totalContributions: transformedContributions.length,
      totalAmount: transformedContributions.reduce((sum, c) => sum + c.amount, 0),
      averageAmount: transformedContributions.length > 0 
        ? transformedContributions.reduce((sum, c) => sum + c.amount, 0) / transformedContributions.length 
        : 0,
      typeDistribution: transformedContributions.reduce((acc, c) => {
        const type = c.paymentMethod
        acc[type] = (acc[type] || 0) + 1
        return acc
      }, {} as Record<string, number>)
    }

    return NextResponse.json({
      contributions: transformedContributions,
      stats,
      isAdmin: isAdminOrApprover
    }, { status: 200 })
    
  } catch (error: unknown) {
    console.error("[CONTRIBUTIONS_HISTORY_GET]", error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}