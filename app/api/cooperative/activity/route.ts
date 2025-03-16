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

    // Get all activities in the cooperative
    const activities = await prisma.activity.findMany({
      where: {
        cooperativeId: membership.cooperativeId
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50 // Limit to last 50 activities
    })

    return NextResponse.json(activities)
  } catch (error) {
    console.error("Error fetching activities:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to fetch activities" },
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
    console.log("Received request body:", body)

    const { type, action, details } = body

    // Validate required fields
    if (!type || !action || !details) {
      console.log("Missing required fields:", { type, action, details })
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate activity type
    const validTypes = ['CONTRIBUTION', 'LOAN', 'MEMBER', 'SETTINGS']
    if (!validTypes.includes(type)) {
      console.log("Invalid activity type:", type)
      return NextResponse.json({ error: "Invalid activity type" }, { status: 400 })
    }

    // Get the user
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      console.log("User not found for clerkUserId:", clerkUserId)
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
      console.log("No cooperative found for user:", user.id)
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    console.log("Creating activity with data:", {
      userId: user.id,
      cooperativeId: membership.cooperativeId,
      type,
      action,
      details
    })

    // Create the activity
    const activity = await prisma.activity.create({
      data: {
        userId: user.id,
        cooperativeId: membership.cooperativeId,
        type,
        action,
        details
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    console.log("Created activity:", activity)
    return NextResponse.json(activity)
  } catch (error) {
    console.error("Error creating activity:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to create activity" },
      { status: 500 }
    )
  }
}