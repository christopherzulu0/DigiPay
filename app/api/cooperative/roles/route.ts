import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get user's cooperative
    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED"
      },
      include: {
        cooperative: true
      }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    // Get all members in the cooperative
    const members = await prisma.cooperativeMember.findMany({
      where: {
        cooperativeId: membership.cooperative.id,
        status: "APPROVED"
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            role: true
          }
        }
      }
    })

    return NextResponse.json({ members })
  } catch (error) {
    console.error("Error fetching members:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to fetch members" },
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    console.log("Received data:", body)

    const { memberId, role } = body

    // Validate the incoming data
    if (!memberId || !role) {
      return NextResponse.json({ error: "Member ID and role are required" }, { status: 400 })
    }

    // Get the admin user making the change
    const adminUser = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!adminUser) {
      return NextResponse.json({ error: "Admin user not found" }, { status: 404 })
    }

    // Get admin's cooperative
    const adminMembership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: adminUser.id,
        status: "APPROVED"
      },
      select: { cooperativeId: true }
    })

    if (!adminMembership) {
      return NextResponse.json({ error: "Admin not found in any cooperative" }, { status: 404 })
    }

    // Get the member being updated
    const memberToUpdate = await prisma.cooperativeMember.findUnique({
      where: { id: Number(memberId) },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    if (!memberToUpdate) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 })
    }

    // Update the member's role and create an activity log
    const [updatedMember] = await prisma.$transaction([
      // Update user role
      prisma.user.update({
        where: { id: memberToUpdate.userId },
        data: { 
          role: role
        },
        select: {
          firstName: true,
          lastName: true,
          role: true
        }
      }),
      // Create activity log
      prisma.activity.create({
        data: {
          userId: adminUser.id,
          cooperativeId: adminMembership.cooperativeId,
          type: "MEMBER",
          action: "UPDATE_ROLE",
          details: `Changed ${memberToUpdate.user.firstName} ${memberToUpdate.user.lastName}'s role to ${role}`
        }
      })
    ])

    return NextResponse.json(updatedMember)
  } catch (error) {
    console.error("Error updating role:", error)
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

