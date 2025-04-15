import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { startOfMonth, endOfMonth, startOfQuarter, endOfQuarter } from "date-fns"

export async function GET() {
  try {
    // Get current date ranges
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)
    const quarterStart = startOfQuarter(now)
    const quarterEnd = endOfQuarter(now)

    // Fetch all cooperatives
    const cooperatives = await prisma.cooperative.findMany({
      include: {
        members: true,
        Contribution: true,
        LoanApplication: {
          where: {
            status: "APPROVED"
          }
        }
      }
    })

    // Calculate metrics
    const totalGroups = cooperatives.length
    const totalMembers = cooperatives.reduce((acc, coop) => acc + coop.members.length, 0)
    
    // Calculate total contributions for the current quarter
    const totalContributions = cooperatives.reduce((acc, coop) => {
      const quarterContributions = coop.Contribution.reduce((sum, contrib) => {
        if (contrib.contributionDate >= quarterStart && contrib.contributionDate <= quarterEnd) {
          return sum + contrib.amount
        }
        return sum
      }, 0)
      return acc + quarterContributions
    }, 0)

    // Calculate active loans
    const activeLoans = cooperatives.reduce((acc, coop) => acc + coop.LoanApplication.length, 0)

    // Calculate average group size
    const avgGroupSize = totalGroups > 0 ? totalMembers / totalGroups : 0

    // Calculate new groups this month
    const newGroupsMTD = cooperatives.filter(coop => 
      coop.createdAt >= monthStart && coop.createdAt <= monthEnd
    ).length

    // Calculate average contribution per member
    const avgContribution = totalMembers > 0 ? totalContributions / totalMembers : 0

    // Calculate repayment rate (this is a simplified version)
    // In a real application, you would need to calculate this based on actual loan payments
    const repaymentRate = 95 // This should be calculated based on actual loan payment data

    return NextResponse.json({
      totalGroups,
      totalMembers,
      totalContributions,
      activeLoans,
      avgGroupSize: Math.round(avgGroupSize),
      repaymentRate,
      newGroupsMTD,
      avgContribution
    })
  } catch (error) {
    console.error('Error fetching cooperative metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cooperative metrics' },
      { status: 500 }
    )
  }
} 