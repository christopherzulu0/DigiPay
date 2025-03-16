import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> | { groupId: string } }
) {
  try {
    // Handle params as either a Promise or direct object
    const resolvedParams = 'then' in params ? await params : params;
    const groupId = resolvedParams.groupId;
    
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const groupIdNum = parseInt(groupId)
    if (isNaN(groupIdNum)) {
      return NextResponse.json(
        { error: "Invalid group ID" },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const group = await prisma.cooperative.findUnique({
      where: { id: groupIdNum },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                profile: {
                  select: {
                    avatar: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 })
    }

    // Add currentUserId to response
    return NextResponse.json({
      ...group,
      currentUserId: user.id
    })
  } catch (error) {
    console.error("Error fetching group:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to fetch group" },
      { status: 500 }
    )
  }
} 