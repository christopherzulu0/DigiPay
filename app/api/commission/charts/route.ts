import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { startOfYear, endOfYear, parseISO, format, eachMonthOfInterval, subMonths } from "date-fns"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromDate = searchParams.get("from")
    const toDate = searchParams.get("to")

    // Parse dates or use default (current year)
    const from = fromDate ? parseISO(fromDate) : startOfYear(new Date())
    const to = toDate ? parseISO(toDate) : endOfYear(new Date())

    // Get all months in the date range
    const months = eachMonthOfInterval({ start: from, end: to })

    // Get gateway partner commission data
    const gatewayPartnerData = await prisma.gatewayPartnerCommission.groupBy({
      by: ["partnerName"],
      where: {
        startDate: {
          gte: from,
          lte: to,
        },
      },
      _sum: {
        calculatedCommission: true,
      },
    })

    // Calculate total gateway partner commission
    const totalGatewayPartnerCommission = gatewayPartnerData.reduce(
      (sum, item) => sum + (item._sum.calculatedCommission || 0),
      0
    )

    // Get total commission data
    const totalCommissionData = await prisma.gatewayPartnerCommission.aggregate({
      where: {
        startDate: {
          gte: from,
          lte: to,
        },
      },
      _sum: {
        calculatedCommission: true,
      },
    })

    const totalCommission = totalCommissionData._sum.calculatedCommission || 0

    // Calculate DigiPay commission (total - gateway partner)
    const digiPayCommission = totalCommission - totalGatewayPartnerCommission

    // Create pie chart data
    const pieChartData = [
      { 
        name: "Gateway Partner", 
        value: totalGatewayPartnerCommission, 
        fill: "#8884d8" 
      },
      { 
        name: "DigiPay", 
        value: digiPayCommission, 
        fill: "#82ca9d" 
      },
    ]

    // Create bar chart data (monthly breakdown)
    const barChartData = await Promise.all(
      months.map(async (month) => {
        const monthStart = new Date(month.getFullYear(), month.getMonth(), 1)
        const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0)

        // Get gateway partner commission for this month
        const monthGatewayPartnerData = await prisma.gatewayPartnerCommission.groupBy({
          by: ["partnerName"],
          where: {
            startDate: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
          _sum: {
            calculatedCommission: true,
          },
        })

        // Calculate gateway partner commission for this month
        const monthGatewayPartnerCommission = monthGatewayPartnerData.reduce(
          (sum, item) => sum + (item._sum.calculatedCommission || 0),
          0
        )

        // Get total commission for this month
        const monthTotalCommissionData = await prisma.gatewayPartnerCommission.aggregate({
          where: {
            startDate: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
          _sum: {
            calculatedCommission: true,
          },
        })

        const monthTotalCommission = monthTotalCommissionData._sum.calculatedCommission || 0

        // Calculate DigiPay commission for this month
        const monthDigiPayCommission = monthTotalCommission - monthGatewayPartnerCommission

        return {
          month: format(month, "MMM"),
          gatewayPartner: monthGatewayPartnerCommission,
          digipay: monthDigiPayCommission,
        }
      })
    )

    return NextResponse.json({
      pieChartData,
      barChartData,
    })
  } catch (error) {
    console.error("Error fetching commission charts:", error)
    return NextResponse.json(
      { error: "Failed to fetch commission charts" },
      { status: 500 }
    )
  }
} 