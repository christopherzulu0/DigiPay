import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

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

    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    })

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    return NextResponse.json(cooperative)
  } catch (error) {
    console.error("Error fetching cooperative:", error)
    return NextResponse.json({ error: "Failed to fetch cooperative" }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const cooperativeId = parseInt(params.id)
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    const body = await request.json()
    const { 
      name, 
      description, 
      allowNewMembers, 
      requireKYC, 
      maxMembers, 
      minContribution, 
      loanInterestRate,
      monthlyContribution,
      groupRules 
    } = body

    const cooperative = await prisma.cooperative.update({
      where: {
        id: cooperativeId,
      },
      data: {
        name,
        description,
        allowNewMembers,
        requireKYC,
        maxMembers,
        minContribution,
        loanInterestRate,
        monthlyContribution,
        groupRules
      },
    })

    return NextResponse.json(cooperative)
  } catch (error) {
    console.error("Error updating cooperative:", error)
    return NextResponse.json({ error: "Failed to update cooperative" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const cooperativeId = parseInt(params.id)
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Check for associated members
    const members = await prisma.cooperativeMember.findMany({
      where: { cooperativeId },
    })

    // If there are members, delete them first
    if (members.length > 0) {
      await prisma.cooperativeMember.deleteMany({
        where: { cooperativeId },
      })
    }

    // Delete associated activities
    await prisma.activity.deleteMany({
      where: { cooperativeId },
    })

    // Now delete the cooperative
    await prisma.cooperative.delete({
      where: { id: cooperativeId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting cooperative:", error)
    const errorMessage = (error as Error).message || "Failed to delete cooperative"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}