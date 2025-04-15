import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database using Clerk userId
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: clerkUserId,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    // Get the cooperative ID from the URL
    const url = new URL(req.url)
    const cooperativeId = parseInt(url.searchParams.get('cooperativeId') || '')
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Get the cooperative
    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
    });

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const sixMonthsAgo = new Date(new Date().setMonth(now.getMonth() - 6))

    // Get contribution trends for the last 6 months
    const contributionTrends = await prisma.contribution.groupBy({
      by: ['contributionDate'],
      where: {
        cooperativeId: cooperativeId,
        contributionDate: {
          gte: sixMonthsAgo
        }
      },
      _sum: {
        amount: true
      }
    })

    // Get disbursement data (loans and savings)
    const disbursementData = await prisma.loanApplication.groupBy({
      by: ['applicationDate'],
      where: {
        cooperativeId: cooperativeId,
        applicationDate: {
          gte: sixMonthsAgo
        },
        status: "APPROVED"
      },
      _sum: {
        amount: true
      }
    })

    // Get total contributions
    const totalContributions = await prisma.contribution.aggregate({
      where: {
        cooperativeId: cooperativeId
      },
      _sum: {
        amount: true
      }
    })

    // Get this month's contributions
    const thisMonthContributions = await prisma.contribution.aggregate({
      where: {
        cooperativeId: cooperativeId,
        contributionDate: {
          gte: firstDayOfMonth
        }
      },
      _sum: {
        amount: true
      }
    })

    // Get total disbursed amount
    const totalDisbursed = await prisma.loanApplication.aggregate({
      where: {
        cooperativeId: cooperativeId,
        status: "APPROVED"
      },
      _sum: {
        amount: true
      }
    })

    // Get recent contributions
    const recentContributions = await prisma.contribution.findMany({
      where: {
        cooperativeId: cooperativeId
      },
      include: {
        user: true
      },
      orderBy: {
        contributionDate: 'desc'
      },
      take: 10
    })

    // Format contribution trends data
    const formattedContributionTrends = contributionTrends.map(item => ({
      month: new Date(item.contributionDate).toLocaleString('default', { month: 'short' }),
      contributions: item._sum.amount || 0
    }))

    // Format disbursement data
    const formattedDisbursementData = disbursementData.map(item => ({
      month: new Date(item.applicationDate).toLocaleString('default', { month: 'short' }),
      loans: item._sum.amount || 0,
      savings: 0 // You might want to add a savings field to your schema
    }))

    // Format recent contributions
    const formattedRecentContributions = recentContributions.map(contribution => ({
      id: contribution.id,
      member: `${contribution.user.firstName} ${contribution.user.lastName}`,
      amount: contribution.amount,
      date: new Date(contribution.contributionDate).toLocaleDateString(),
      category: contribution.category || "Regular",
      status: contribution.status.toLowerCase()
    }))

    return NextResponse.json({
      contributionTrends: formattedContributionTrends,
      disbursementData: formattedDisbursementData,
      totalContributions: totalContributions._sum.amount || 0,
      thisMonthContributions: thisMonthContributions._sum.amount || 0,
      totalDisbursed: totalDisbursed._sum.amount || 0,
      recentContributions: formattedRecentContributions,
      cooperativeName: cooperative.name
    })
  } catch (error) {
    console.error("[CONTRIBUTION_STATISTICS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch contribution statistics" }, { status: 500 })
  }
} 