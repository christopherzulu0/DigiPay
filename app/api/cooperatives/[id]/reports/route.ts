import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { startOfMonth, endOfMonth, eachMonthOfInterval, format } from "date-fns"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const cooperativeId = parseInt(params.id)
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Get date range from query parameters
    const { searchParams } = new URL(request.url)
    const fromDate = new Date(searchParams.get("from") || "")
    const toDate = new Date(searchParams.get("to") || "")

    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      return NextResponse.json({ error: "Invalid date range" }, { status: 400 })
    }

    // Get cooperative details
    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
      include: {
        members: {
          include: {
            cooperativeUser: true,
          },
        },
      },
    })

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    // Get all months in the date range
    const months = eachMonthOfInterval({ start: fromDate, end: toDate })

    // Calculate member growth data
    const memberGrowth = await Promise.all(
      months.map(async (month) => {
        const start = startOfMonth(month)
        const end = endOfMonth(month)
        const members = await prisma.cooperativeMember.count({
          where: {
            cooperativeId,
            joinedDate: {
              lte: end,
            },
          },
        })
        return {
          month: format(month, "MMM yyyy"),
          members,
        }
      })
    )

    // Calculate contribution data
    const contributionData = await Promise.all(
      months.map(async (month) => {
        const start = startOfMonth(month)
        const end = endOfMonth(month)
        const contributions = await prisma.contribution.aggregate({
          where: {
            cooperativeId,
            contributionDate: {
              gte: start,
              lte: end,
            },
          },
          _sum: {
            amount: true,
          },
        })
        return {
          month: format(month, "MMM yyyy"),
          contributions: contributions._sum.amount || 0,
        }
      })
    )

    // Calculate disbursement data
    const disbursementData = await Promise.all(
      months.map(async (month) => {
        const start = startOfMonth(month)
        const end = endOfMonth(month)
        const [loans, savings] = await Promise.all([
          prisma.loanApplication.aggregate({
            where: {
              cooperativeId,
              applicationDate: {
                gte: start,
                lte: end,
              },
              status: "APPROVED",
            },
            _sum: {
              amount: true,
            },
          }),
          prisma.accountTransaction.aggregate({
            where: {
              transactionType: {
                name: "WITHDRAWAL",
              },
              transactionDate: {
                gte: start,
                lte: end,
              },
              user: {
                cooperatives: {
                  some: {
                    cooperativeId,
                  },
                },
              },
            },
            _sum: {
              amount: true,
            },
          }),
        ])
        return {
          month: format(month, "MMM yyyy"),
          loans: loans._sum.amount || 0,
          savings: savings._sum.amount || 0,
        }
      })
    )

    // Calculate totals
    const totalMembers = cooperative.members.length
    const totalContributions = contributionData.reduce((sum, month) => sum + month.contributions, 0)
    const activeLoans = await prisma.loanApplication.count({
      where: {
        cooperativeId,
        status: "APPROVED",
        remainingBalance: {
          gt: 0,
        },
      },
    })
    const totalDisbursements = disbursementData.reduce(
      (sum, month) => sum + month.loans + month.savings,
      0
    )

    return NextResponse.json({
      totalMembers,
      totalContributions,
      activeLoans,
      totalDisbursements,
      memberGrowth,
      contributionData,
      disbursementData,
    })
  } catch (error) {
    console.error("Error fetching cooperative reports:", error)
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 })
  }
} 