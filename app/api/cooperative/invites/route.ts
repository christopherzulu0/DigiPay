import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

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
      select: { cooperativeId: true }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    // Get all invites for the cooperative
    const invites = await prisma.invite.findMany({
      where: {
        cooperativeId: membership.cooperativeId
      },
      include: {
        invitedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(invites)
  } catch (error) {
    console.error("Error fetching invites:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to fetch invites" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { email, role } = body

    if (!email || !role) {
      return NextResponse.json(
        { error: "Email and role are required" },
        { status: 400 }
      )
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
      select: { cooperativeId: true }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    // Check if invite already exists
    const existingInvite = await prisma.invite.findFirst({
      where: {
        email,
        cooperativeId: membership.cooperativeId,
        status: "PENDING"
      }
    })

    if (existingInvite) {
      return NextResponse.json(
        { error: "An invite for this email already exists" },
        { status: 400 }
      )
    }

    // Create the invite
    const invite = await prisma.invite.create({
      data: {
        email,
        role,
        status: "PENDING",
        cooperativeId: membership.cooperativeId,
        invitedById: user.id
      },
      include: {
        invitedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    // TODO: Send invitation email

    return NextResponse.json(invite)
  } catch (error) {
    console.error("Error creating invite:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to create invite" },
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
    const { inviteId, status } = body

    if (!inviteId || !status) {
      return NextResponse.json(
        { error: "Invite ID and status are required" },
        { status: 400 }
      )
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Update the invite
    const invite = await prisma.invite.update({
      where: { id: inviteId },
      data: { status },
      include: {
        invitedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(invite)
  } catch (error) {
    console.error("Error updating invite:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to update invite" },
      { status: 500 }
    )
  }
} 