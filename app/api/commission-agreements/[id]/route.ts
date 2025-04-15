import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET /api/commission-agreements/[id]
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      )
    }

    const agreement = await prisma.commissionAgreement.findUnique({
      where: { id },
      include: {
        partner: true,
      },
    })

    if (!agreement) {
      return NextResponse.json(
        { error: "Commission agreement not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(agreement)
  } catch (error) {
    console.error("Error fetching commission agreement:", error)
    return NextResponse.json(
      { error: "Failed to fetch commission agreement" },
      { status: 500 }
    )
  }
}

// PUT /api/commission-agreements/[id]
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      )
    }
    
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

    // Update the commission agreement
    const agreement = await prisma.commissionAgreement.update({
      where: { id },
      data: {
        name,
        type,
        rate,
        partnerId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
      include: {
        partner: true,
      },
    })

    return NextResponse.json(agreement)
  } catch (error) {
    console.error("Error updating commission agreement:", error)
    return NextResponse.json(
      { error: "Failed to update commission agreement" },
      { status: 500 }
    )
  }
}

// PATCH /api/commission-agreements/[id]
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    const { status } = body

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      )
    }

    const agreement = await prisma.commissionAgreement.update({
      where: { id },
      data: { status },
      include: {
        partner: true,
      },
    })

    return NextResponse.json(agreement)
  } catch (error) {
    console.error("Error updating commission agreement:", error)
    return NextResponse.json(
      { error: "Failed to update commission agreement" },
      { status: 500 }
    )
  }
}

// DELETE /api/commission-agreements/[id]
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid ID format" },
        { status: 400 }
      )
    }

    await prisma.commissionAgreement.delete({
      where: { id },
    })

    return NextResponse.json({ message: "Commission agreement deleted successfully" })
  } catch (error) {
    console.error("Error deleting commission agreement:", error)
    return NextResponse.json(
      { error: "Failed to delete commission agreement" },
      { status: 500 }
    )
  }
} 