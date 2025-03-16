import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user and their cooperative membership
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true, role: true }
        }
      }
    })

    if (!user?.cooperatives?.[0]) {
      return NextResponse.json({ error: "Not a cooperative member" }, { status: 403 })
    }

    const membership = user.cooperatives[0]

    // Fetch all members of the cooperative
    const members = await prisma.cooperativeMember.findMany({
      where: {
        cooperativeId: membership.cooperativeId
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberId: true
          }
        }
      },
      orderBy: {
        joinedDate: 'desc'
      }
    })

    return NextResponse.json(members)
  } catch (error) {
    console.error("[MEMBERS_LIST]", error)
    return NextResponse.json(
      { error: "Failed to fetch members list" },
      { status: 500 }
    )
  }
} 