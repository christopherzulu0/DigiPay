import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return new NextResponse(JSON.stringify({ error: "Unauthorized" }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Get the request body
    const body = await req.json()
    if (!body || !body.title || !body.content) {
      return new NextResponse(JSON.stringify({ error: "Title and content are required" }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const { title, content } = body

    // Get the user and check if they're a group admin
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      include: {
        cooperativeMember: true
      }
    })

    if (!user || !user.cooperativeMember) {
      return new NextResponse(JSON.stringify({ error: "User not found or not a cooperative member" }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Check if user is a GROUP_ADMIN
    if (!["GROUP_ADMIN", "SUPER_ADMIN"].includes(user.cooperativeMember.role)) {
      return new NextResponse(JSON.stringify({ error: "Insufficient permissions" }), { 
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Create the announcement
    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        cooperativeId: user.cooperativeMember.cooperativeId,
        createdBy: user.id
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(announcement)
  } catch (error) {
    console.error("[CREATE_ANNOUNCEMENT]", error)
    return new NextResponse(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Internal server error" 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}

export async function GET() {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return new NextResponse(JSON.stringify({ error: "Unauthorized" }), { 
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // First find the user
    const user = await prisma.user.findUnique({
      where: { 
        clerkUserId: session.userId 
      }
    })

    if (!user) {
      return new NextResponse(JSON.stringify({ error: "User not found" }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Then get their cooperative membership
    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: 'APPROVED'
      }
    })

    if (!membership) {
      return new NextResponse(JSON.stringify({ error: "Not a cooperative member" }), { 
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Check if user is a GROUP_ADMIN
    if (!["GROUP_ADMIN", "SUPER_ADMIN"].includes(membership.role)) {
      return new NextResponse(JSON.stringify({ error: "Insufficient permissions" }), { 
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // Get announcements for the user's cooperative
    const announcements = await prisma.announcement.findMany({
      where: {
        cooperativeId: membership.cooperativeId
      },
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        author: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(announcements)
  } catch (error) {
    console.error("[GET_ANNOUNCEMENTS]", error)
    return new NextResponse(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Internal server error" 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
} 