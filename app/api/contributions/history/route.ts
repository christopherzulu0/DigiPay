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
  category: string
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
  allocations: {
    id: number
    month: string
    amount: number
  }[]
}

type PrismaContribution = {
  id: number
  userId: number
  amount: number
  contributionDate: Date
  category: string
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
  allocations: {
    id: number
    month: string
    amount: number
  }[]
}

export async function GET(request: NextRequest) {
  try {
    // Get all contributions
    const contributions = await prisma.contribution.findMany({
      where: { 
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
        },
        allocations: true
      },
    }) as unknown as PrismaContribution[]

    // Transform the data to match the expected format
    const transformedContributions: TransformedContribution[] = contributions.map((contribution) => ({
      id: contribution.id,
      userId: contribution.userId,
      amount: contribution.amount,
      date: contribution.contributionDate.toISOString(),
      category: contribution.category,
      type: contribution.type || contribution.paymentMethod,
      status: contribution.status,
      notes: contribution.description,
      paymentMethod: contribution.paymentMethod,
      user: contribution.user,
      allocations: contribution.allocations
    }))

    return NextResponse.json({
      contributions: transformedContributions,
    }, { status: 200 })
    
  } catch (error: unknown) {
    console.error("[CONTRIBUTIONS_HISTORY_GET]", error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}