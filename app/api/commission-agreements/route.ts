import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/commission-agreements
export async function GET() {
  try {
    const agreements = await prisma.commissionAgreement.findMany({
      include: {
        partner: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(agreements)
  } catch (error) {
    console.error("Error fetching commission agreements:", error)
    return NextResponse.json(
      { error: "Failed to fetch commission agreements" },
      { status: 500 }
    )
  }
}

// POST /api/commission-agreements
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, type, rate, partnerId, startDate, endDate } = body

    // Validate required fields
    if (!name || !type || !rate || !partnerId || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Check if the partner exists
    const partner = await prisma.gatewayPartner.findUnique({
      where: { id: partnerId },
    })

    if (!partner) {
      return NextResponse.json(
        { error: "Partner not found" },
        { status: 404 }
      )
    }

    // Create the commission agreement
    const agreement = await prisma.$transaction(async (tx) => {
      return tx.commissionAgreement.create({
        data: {
          name,
          type,
          rate,
          partnerId,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          status: "Active",
        },
        include: {
          partner: true,
        },
      })
    })

    return NextResponse.json(agreement)
  } catch (error) {
    console.error("Error creating commission agreement:", error)
    return NextResponse.json(
      { error: "Failed to create commission agreement" },
      { status: 500 }
    )
  }
} 