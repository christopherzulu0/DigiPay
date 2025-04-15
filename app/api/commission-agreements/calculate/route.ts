import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/commission-agreements/calculate
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const agreementId = searchParams.get("agreementId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    if (!agreementId) {
      return NextResponse.json(
        { error: "Agreement ID is required" },
        { status: 400 }
      )
    }

    // Get the agreement details
    const agreement = await prisma.commissionAgreement.findUnique({
      where: { id: agreementId },
      include: {
        partner: true,
      },
    })

    if (!agreement) {
      return NextResponse.json(
        { error: "Agreement not found" },
        { status: 404 }
      )
    }

    // Calculate date range
    const start = startDate ? new Date(startDate) : new Date()
    const end = endDate ? new Date(endDate) : new Date()
    start.setHours(0, 0, 0, 0)
    end.setHours(23, 59, 59, 999)

    // Get transactions for the date range
    const transactions = await prisma.accountTransaction.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
        status: "COMPLETED",
      },
      select: {
        amount: true,
        currency: true,
      },
    })

    // Calculate transaction volume
    const transactionVolume = transactions.reduce((total, transaction) => {
      return total + Number(transaction.amount)
    }, 0)

    // Calculate commission based on agreement type and rate
    let calculatedCommission = 0
    const rate = agreement.rate

    if (agreement.type === "FIXED") {
      // For fixed rate, extract the numeric value
      const fixedRate = parseFloat(rate.replace(/[^0-9.]/g, ""))
      calculatedCommission = fixedRate
    } else if (agreement.type === "PERCENTAGE") {
      // For percentage rate, extract the numeric value and calculate
      const percentageRate = parseFloat(rate.replace(/[^0-9.]/g, ""))
      calculatedCommission = (transactionVolume * percentageRate) / 100
    } else if (agreement.type === "FIXED_PLUS_PERCENTAGE") {
      // For fixed + percentage rate, handle different formats
      if (rate.includes("+")) {
        const [fixedPart, percentagePart] = rate.split("+").map(part => part.trim())
        const fixedRate = parseFloat(fixedPart.replace(/[^0-9.]/g, ""))
        const percentageRate = parseFloat(percentagePart.replace(/[^0-9.]/g, ""))
        calculatedCommission = fixedRate + (transactionVolume * percentageRate) / 100
      } else {
        // Handle case where rate is just a number
        const percentageRate = parseFloat(rate.replace(/[^0-9.]/g, ""))
        calculatedCommission = (transactionVolume * percentageRate) / 100
      }
    }

    return NextResponse.json({
      agreementId,
      startDate: start,
      endDate: end,
      transactionCount: transactions.length,
      transactionVolume,
      calculatedCommission,
    })
  } catch (error) {
    console.error("Error calculating commission:", error)
    return NextResponse.json(
      { error: "Failed to calculate commission" },
      { status: 500 }
    )
  }
} 