import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

interface FinancialDataItem {
  month: Date
  contributions: string | number
  loans: string | number
  repayments: string | number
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

    console.log('Date Range:', { startDate, endDate }) // Debug log

    // Get user's cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    console.log('User and Cooperative:', { 
      userId: user?.id,
      cooperativeId: user?.cooperatives?.[0]?.cooperativeId 
    }) // Debug log

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = user.cooperatives[0].cooperativeId

    // Get financial data
    const financialData = await prisma.$queryRaw<FinancialDataItem[]>`
      WITH monthly_data AS (
        SELECT 
          DATE_TRUNC('month', c."contributionDate") as month,
          SUM(c.amount) as contributions,
          COUNT(DISTINCT c."userId") as contributors
        FROM "Contribution" c
        WHERE 
          c."cooperativeId" = ${cooperativeId}
          AND c.status = 'Approved'
          AND c."contributionDate" >= ${startDate ? new Date(startDate) : new Date(0)}
          AND c."contributionDate" <= ${endDate ? new Date(endDate) : new Date()}
        GROUP BY DATE_TRUNC('month', c."contributionDate")
      ),
      loan_data AS (
        SELECT 
          DATE_TRUNC('month', l."applicationDate") as month,
          SUM(l.amount) as loans,
          SUM(l."amountPaid") as repayments
        FROM "LoanApplication" l
        WHERE 
          l."cooperativeId" = ${cooperativeId}
          AND l.status = 'APPROVED'
          AND l."applicationDate" >= ${startDate ? new Date(startDate) : new Date(0)}
          AND l."applicationDate" <= ${endDate ? new Date(endDate) : new Date()}
        GROUP BY DATE_TRUNC('month', l."applicationDate")
      )
      SELECT 
        COALESCE(md.month, ld.month) as month,
        COALESCE(md.contributions, 0) as contributions,
        COALESCE(ld.loans, 0) as loans,
        COALESCE(ld.repayments, 0) as repayments
      FROM monthly_data md
      FULL OUTER JOIN loan_data ld ON md.month = ld.month
      ORDER BY month ASC
    `

    console.log('Raw Financial Data:', financialData) // Debug log

    // Transform data for the chart
    const chartData = financialData.map((item) => ({
      month: new Date(item.month).toLocaleString('default', { month: 'short' }),
      contributions: Number(item.contributions) || 0,
      loans: Number(item.loans) || 0,
      repayments: Number(item.repayments) || 0
    }))

    console.log('Transformed Chart Data:', chartData) // Debug log

    return NextResponse.json(chartData)
  } catch (error) {
    console.error("Error fetching financial data:", error)
    return NextResponse.json({ error: "Failed to fetch financial data" }, { status: 500 })
  }
} 