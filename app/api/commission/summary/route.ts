import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { startOfYear, endOfYear, subYears, parseISO } from "date-fns"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromDate = searchParams.get("from")
    const toDate = searchParams.get("to")

    // Parse dates or use default (current year)
    const from = fromDate ? parseISO(fromDate) : startOfYear(new Date())
    const to = toDate ? parseISO(toDate) : endOfYear(new Date())

    // Get current year data
    const currentYearData = await prisma.gatewayPartnerCommission.aggregate({
      where: {
        startDate: {
          gte: from,
          lte: to,
        },
      },
      _sum: {
        transactionVolume: true,
        calculatedCommission: true,
      },
    })

    // Get previous year data for comparison
    const previousYearFrom = subYears(from, 1)
    const previousYearTo = subYears(to, 1)
    
    const previousYearData = await prisma.gatewayPartnerCommission.aggregate({
      where: {
        startDate: {
          gte: previousYearFrom,
          lte: previousYearTo,
        },
      },
      _sum: {
        transactionVolume: true,
        calculatedCommission: true,
      },
    })

    // Calculate growth percentages
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return 0
      return ((current - previous) / previous) * 100
    }

    const currentTransactionVolume = currentYearData._sum.transactionVolume || 0
    const previousTransactionVolume = previousYearData._sum.transactionVolume || 0
    const currentCommission = currentYearData._sum.calculatedCommission || 0
    const previousCommission = previousYearData._sum.calculatedCommission || 0

    // Get gateway partner specific data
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

    // Calculate gateway partner commission
    const gatewayPartnerCommission = gatewayPartnerData.reduce(
      (sum, item) => sum + (item._sum.calculatedCommission || 0),
      0
    )

    // Calculate DigiPay commission (total - gateway partner)
    const digiPayCommission = currentCommission - gatewayPartnerCommission

    // Get previous year gateway partner data
    const previousGatewayPartnerData = await prisma.gatewayPartnerCommission.groupBy({
      by: ["partnerName"],
      where: {
        startDate: {
          gte: previousYearFrom,
          lte: previousYearTo,
        },
      },
      _sum: {
        calculatedCommission: true,
      },
    })

    // Calculate previous year gateway partner commission
    const previousGatewayPartnerCommission = previousGatewayPartnerData.reduce(
      (sum, item) => sum + (item._sum.calculatedCommission || 0),
      0
    )

    // Calculate previous year DigiPay commission
    const previousDigiPayCommission = previousCommission - previousGatewayPartnerCommission

    // Calculate growth rates
    const transactionVolumeGrowth = calculateGrowth(
      currentTransactionVolume,
      previousTransactionVolume
    )
    const totalCommissionGrowth = calculateGrowth(currentCommission, previousCommission)
    const gatewayPartnerGrowth = calculateGrowth(
      gatewayPartnerCommission,
      previousGatewayPartnerCommission
    )
    const digiPayGrowth = calculateGrowth(digiPayCommission, previousDigiPayCommission)

    return NextResponse.json({
      totalCommission: currentCommission,
      gatewayPartnerCommission,
      digiPayCommission,
      transactionVolume: currentTransactionVolume,
      totalCommissionGrowth,
      gatewayPartnerGrowth,
      digiPayGrowth,
      transactionVolumeGrowth,
    })
  } catch (error) {
    console.error("Error fetching commission summary:", error)
    return NextResponse.json(
      { error: "Failed to fetch commission summary" },
      { status: 500 }
    )
  }
} 