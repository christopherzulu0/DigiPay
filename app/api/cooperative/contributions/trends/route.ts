import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

interface MonthlyData {
  month: string
  actual: number
  target: number
}

export async function GET(request: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Get the user and their cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED"
      },
      select: { cooperativeId: true }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = membership.cooperativeId

    // Get actual contributions grouped by month
    const actualContributions = await prisma.contribution.groupBy({
      by: ['contributionDate'],
      where: {
        cooperativeId,
        status: 'Approved',
        contributionDate: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      },
      _sum: {
        amount: true
      }
    })

    // Get contribution goals
    const contributionGoals = await prisma.contributionGoal.findMany({
      where: {
        userId: user.id,
        startDate: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      },
      select: {
        startDate: true,
        targetAmount: true
      }
    })

    // Transform data for the chart
    const monthlyData = new Map<string, MonthlyData>()

    // Process actual contributions
    actualContributions.forEach(item => {
      if (item.contributionDate && item._sum.amount) {
        const month = new Date(item.contributionDate).toLocaleString('default', { month: 'short' })
        if (!monthlyData.has(month)) {
          monthlyData.set(month, { month, actual: 0, target: 0 })
        }
        const data = monthlyData.get(month)
        if (data) {
          data.actual = Number(item._sum.amount)
        }
      }
    })

    // Process contribution goals
    contributionGoals.forEach(item => {
      if (item.startDate && item.targetAmount) {
        const month = new Date(item.startDate).toLocaleString('default', { month: 'short' })
        if (!monthlyData.has(month)) {
          monthlyData.set(month, { month, actual: 0, target: 0 })
        }
        const data = monthlyData.get(month)
        if (data) {
          data.target = Number(item.targetAmount)
        }
      }
    })

    // Convert Map to Array and sort by month
    const chartData = Array.from(monthlyData.values())
    
    // If no data, return empty array
    if (chartData.length === 0) {
      return NextResponse.json([])
    }

    return NextResponse.json(chartData)
  } catch (error) {
    console.error("Error fetching contribution trends:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json({ 
      error: "Failed to fetch contribution trends",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
} 