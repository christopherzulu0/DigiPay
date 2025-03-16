import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

interface LoanPerformanceData {
  name: string
  value: number
  count: number
}

export async function GET(request: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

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

    // Get all loan applications for the cooperative
    const totalLoans = await prisma.loanApplication.count({
      where: {
        cooperativeId
      }
    })

    // Get loan performance data
    const loanStats = await prisma.loanApplication.groupBy({
      by: ['status'],
      where: {
        cooperativeId,
        status: {
          in: ['APPROVED', 'PENDING', 'REJECTED']
        }
      },
      _count: {
        _all: true
      }
    })

    // Transform data for the pie chart
    const performanceData: LoanPerformanceData[] = []

    // Transform the data using total loans as denominator
    loanStats.forEach(stat => {
      const percentage = (stat._count._all / totalLoans) * 100
      
      performanceData.push({
        name: stat.status,
        value: percentage,
        count: stat._count._all
      })
    })

    // Add missing statuses with 0 values
    const statuses = ['APPROVED', 'PENDING', 'REJECTED']
    statuses.forEach(status => {
      if (!performanceData.find(data => data.name === status)) {
        performanceData.push({
          name: status,
          value: 0,
          count: 0
        })
      }
    })

    // Sort by status to maintain consistent order
    performanceData.sort((a, b) => a.name.localeCompare(b.name))

    return NextResponse.json(performanceData)
  } catch (error) {
    console.error("Error fetching loan performance:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json({ 
      error: "Failed to fetch loan performance data",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
} 