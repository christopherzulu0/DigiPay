import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query) {
      return NextResponse.json({ error: "Search query is required" }, { status: 400 })
    }

    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = user.cooperatives[0].cooperativeId

    // Get existing member user IDs
    const existingMembers = await prisma.cooperativeMember.findMany({
      where: { cooperativeId },
      select: { userId: true }
    })
    const existingMemberIds = existingMembers.map(member => member.userId)

    // Search for users not in the cooperative
    const users = await prisma.user.findMany({
      where: {
        AND: [
          {
            OR: [
              { firstName: { contains: query, mode: 'insensitive' } },
              { lastName: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
            ],
          },
          {
            id: { notIn: existingMemberIds }
          }
        ]
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
      take: 10, // Limit results
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error("[USER_SEARCH]", error)
    return NextResponse.json(
      { error: "Failed to search users" },
      { status: 500 }
    )
  }
} 