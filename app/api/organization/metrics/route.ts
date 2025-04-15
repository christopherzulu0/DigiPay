import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear, subWeeks, subMonths, subQuarters, subYears } from "date-fns"

export async function GET(request: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      console.error("No user ID found in auth")
      return NextResponse.json(
        { 
          error: "Unauthorized", 
          details: "Please sign in to view organization metrics",
          status: 401 
        }, 
        { status: 401 }
      )
    }

    // Get timeframe from query parameters
    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get("timeframe") || "monthly"

    if (!["weekly", "monthly", "quarterly", "yearly"].includes(timeframe)) {
      console.error("Invalid timeframe:", timeframe)
      return NextResponse.json(
        { 
          error: "Invalid timeframe", 
          details: "Timeframe must be weekly, monthly, quarterly, or yearly",
          status: 400 
        }, 
        { status: 400 }
      )
    }

    // Use current date as reference point instead of latest contribution
    const referenceDate = new Date()

    let currentStart: Date
    let currentEnd: Date
    let previousStart: Date
    let previousEnd: Date

    try {
      switch (timeframe) {
        case "weekly":
          currentStart = startOfWeek(referenceDate, { weekStartsOn: 1 })
          currentEnd = endOfWeek(referenceDate, { weekStartsOn: 1 })
          previousStart = startOfWeek(subWeeks(referenceDate, 1), { weekStartsOn: 1 })
          previousEnd = endOfWeek(subWeeks(referenceDate, 1), { weekStartsOn: 1 })
          break
        case "monthly":
          currentStart = startOfMonth(referenceDate)
          currentEnd = endOfMonth(referenceDate)
          previousStart = startOfMonth(subMonths(referenceDate, 1))
          previousEnd = endOfMonth(subMonths(referenceDate, 1))
          break
        case "quarterly":
          currentStart = startOfQuarter(referenceDate)
          currentEnd = endOfQuarter(referenceDate)
          previousStart = startOfQuarter(subQuarters(referenceDate, 1))
          previousEnd = endOfQuarter(subQuarters(referenceDate, 1))
          break
        case "yearly":
          currentStart = startOfYear(referenceDate)
          currentEnd = endOfYear(referenceDate)
          previousStart = startOfYear(subYears(referenceDate, 1))
          previousEnd = endOfYear(subYears(referenceDate, 1))
          break
        default:
          throw new Error(`Invalid timeframe: ${timeframe}`)
      }

      // Adjust the end dates to include the full day
      currentEnd = new Date(currentEnd.setHours(23, 59, 59, 999))
      previousEnd = new Date(previousEnd.setHours(23, 59, 59, 999))

      console.log("Date ranges for timeframe:", timeframe, {
        referenceDate: referenceDate.toISOString(),
        currentStart: currentStart.toISOString(),
        currentEnd: currentEnd.toISOString(),
        previousStart: previousStart.toISOString(),
        previousEnd: previousEnd.toISOString(),
      })
    } catch (error) {
      console.error("Error calculating date ranges:", error)
      return NextResponse.json(
        { error: "Failed to calculate date ranges", details: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      )
    }

    // Get loan payment transaction type
    let loanPaymentType
    try {
      // First try to find the transaction type
      loanPaymentType = await prisma.transactionType.findFirst({
        where: { name: "LOAN_PAYMENT" },
      })

      // If it doesn't exist, try to create it
      if (!loanPaymentType) {
        console.log("Creating LOAN_PAYMENT transaction type...")
        try {
          // First try to find it again in case it was created by another request
          loanPaymentType = await prisma.transactionType.findFirst({
            where: { name: "LOAN_PAYMENT" },
          })

          // If still not found, try to create it
          if (!loanPaymentType) {
            loanPaymentType = await prisma.transactionType.create({
              data: { 
                name: "LOAN_PAYMENT"
              },
            })
            console.log("Successfully created LOAN_PAYMENT transaction type:", loanPaymentType)
          }
        } catch (createError) {
          console.error("Error creating transaction type:", createError)
          // If creation fails, try to find it one last time
          loanPaymentType = await prisma.transactionType.findFirst({
            where: { name: "LOAN_PAYMENT" },
          })
          if (!loanPaymentType) {
            throw new Error("Failed to create or find LOAN_PAYMENT transaction type")
          }
        }
      }

      if (!loanPaymentType) {
        throw new Error("Could not find or create LOAN_PAYMENT transaction type")
      }

      console.log("Using transaction type:", loanPaymentType)
    } catch (error) {
      console.error("Error handling transaction type:", error)
      return NextResponse.json(
        { error: "Failed to handle transaction type", details: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      )
    }

    // Fetch current period metrics
    try {
      // First, let's check if there are any contributions in the date range
      const contributionsInRange = await prisma.contribution.findMany({
        where: {
          contributionDate: {
            gte: currentStart,
            lte: currentEnd,
          },
          status: "Approved",
        },
        select: {
          id: true,
          amount: true,
          contributionDate: true,
          status: true,
          cooperativeId: true,
        },
      })

      console.log("Contributions found in current period:", {
        count: contributionsInRange.length,
        totalAmount: contributionsInRange.reduce((sum, c) => sum + c.amount, 0),
        contributions: contributionsInRange
      })

      // Check contributions in previous period
      const previousContributionsInRange = await prisma.contribution.findMany({
        where: {
          contributionDate: {
            gte: previousStart,
            lte: previousEnd,
          },
          status: "Approved",
        },
        select: {
          id: true,
          amount: true,
          contributionDate: true,
          status: true,
          cooperativeId: true,
        },
      })

      console.log("Contributions found in previous period:", {
        count: previousContributionsInRange.length,
        totalAmount: previousContributionsInRange.reduce((sum, c) => sum + c.amount, 0),
        contributions: previousContributionsInRange
      })

      const [
        currentGroups,
        currentMembers,
        currentContributions,
        currentLoans,
        currentRepayments,
        currentNewGroups,
      ] = await Promise.all([
        // Total Groups (all cooperatives)
        prisma.cooperative.count(),
        // Total Members (all cooperative members)
        prisma.cooperativeMember.count(),
        // Total Contributions (all contributions in the period)
        prisma.contribution.aggregate({
          where: {
            contributionDate: {
              gte: currentStart,
              lte: currentEnd,
            },
            status: "Approved",
          },
          _sum: {
            amount: true,
          },
        }),
        // Active Loans (all approved loans with remaining balance)
        prisma.loanApplication.count({
          where: {
            status: "APPROVED",
            remainingBalance: {
              gt: 0
            }
          }
        }),
        // Repayments (all loan payments in the period)
        prisma.accountTransaction.aggregate({
          where: {
            transactionTypeId: loanPaymentType.id,
            transactionDate: {
              gte: currentStart,
              lte: currentEnd,
            },
          },
          _sum: {
            amount: true,
          },
        }),
        // New Groups MTD (all new cooperatives in the period)
        prisma.cooperative.count({
          where: {
            createdAt: {
              gte: currentStart,
              lte: currentEnd,
            },
          },
        }),
      ])

      console.log("Current period metrics:", {
        currentGroups,
        currentMembers,
        currentContributions: currentContributions._sum.amount,
        currentLoans,
        currentRepayments: currentRepayments._sum.amount,
        currentNewGroups,
      })

      // Fetch previous period metrics
      const [
        previousGroups,
        previousMembers,
        previousContributions,
        previousLoans,
        previousRepayments,
        previousNewGroups,
      ] = await Promise.all([
        // Total Groups (all cooperatives up to previous period)
        prisma.cooperative.count({
          where: {
            createdAt: {
              lte: previousEnd,
            },
          },
        }),
        // Total Members (all cooperative members up to previous period)
        prisma.cooperativeMember.count({
          where: {
            joinedDate: {
              lte: previousEnd,
            },
          },
        }),
        // Total Contributions (all contributions in previous period)
        prisma.contribution.aggregate({
          where: {
            contributionDate: {
              gte: previousStart,
              lte: previousEnd,
            },
            status: "Approved",
          },
          _sum: {
            amount: true,
          },
        }),
        // Active Loans (all approved loans with remaining balance)
        prisma.loanApplication.count({
          where: {
            status: "APPROVED",
            remainingBalance: {
              gt: 0
            }
          }
        }),
        // Repayments (all loan payments in previous period)
        prisma.accountTransaction.aggregate({
          where: {
            transactionTypeId: loanPaymentType.id,
            transactionDate: {
              gte: previousStart,
              lte: previousEnd,
            },
          },
          _sum: {
            amount: true,
          },
        }),
        // New Groups (all new cooperatives in previous period)
        prisma.cooperative.count({
          where: {
            createdAt: {
              gte: previousStart,
              lte: previousEnd,
            },
          },
        }),
      ])

      console.log("Previous period metrics:", {
        previousGroups,
        previousMembers,
        previousContributions: previousContributions._sum.amount,
        previousLoans,
        previousRepayments: previousRepayments._sum.amount,
        previousNewGroups,
      })

      // Calculate derived metrics
      const avgGroupSize = currentGroups > 0 ? currentMembers / currentGroups : 0
      const previousAvgGroupSize = previousGroups > 0 ? previousMembers / previousGroups : 0

      const repaymentRate = currentLoans > 0
        ? ((currentRepayments._sum.amount || 0) / currentLoans) * 100
        : 0
      const previousRepaymentRate = previousLoans > 0
        ? ((previousRepayments._sum.amount || 0) / previousLoans) * 100
        : 0

      // Use raw contribution amounts without any modification
      const totalContributions = currentContributions._sum.amount || 0
      const previousTotalContributions = previousContributions._sum.amount || 0
      const avgContribution = totalContributions
      const previousAvgContribution = previousTotalContributions

      const response = {
        // Current period metrics
        totalGroups: currentGroups,
        totalMembers: currentMembers,
        totalContributions,
        activeLoans: currentLoans,
        avgGroupSize,
        repaymentRate,
        newGroupsMTD: currentNewGroups,
        avgContribution,

        // Previous period metrics
        previousTotalGroups: previousGroups,
        previousTotalMembers: previousMembers,
        previousTotalContributions,
        previousActiveLoans: previousLoans,
        previousAvgGroupSize,
        previousRepaymentRate,
        previousNewGroupsMTD: previousNewGroups,
        previousAvgContribution,
      }

      console.log("Final response:", response)
      return NextResponse.json(response)
    } catch (error) {
      console.error("Error fetching metrics:", error)
      return NextResponse.json(
        { error: "Failed to fetch organization metrics", details: error instanceof Error ? error.message : "Unknown error" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("Error in organization metrics endpoint:", error)
    return NextResponse.json(
      { error: "Failed to process request", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
} 