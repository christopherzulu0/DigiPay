import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await props.params
    const cooperativeId = parseInt(id)
    if (isNaN(cooperativeId)) {
      return new NextResponse("Invalid cooperative ID", { status: 400 })
    }

    const members = await prisma.cooperativeMember.findMany({
      where: {
        cooperativeId: cooperativeId,
      },
      include: {
        cooperativeUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        cooperative: {
          select: {
            id: true,
            name: true,
          },
        },
        bannedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        joinedDate: 'desc',
      },
    })

    return NextResponse.json(members)
  } catch (error) {
    console.error("[COOPERATIVE_MEMBERS_GET]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await props.params
    const cooperativeId = parseInt(id)
    if (isNaN(cooperativeId)) {
      return new NextResponse("Invalid cooperative ID", { status: 400 })
    }

    const body = await request.json()
    const { email, role } = body

    // Find the user by email
    const dbUser = await prisma.user.findUnique({
      where: {
        email: email,
      },
    })

    if (!dbUser) {
      return new NextResponse("User not found", { status: 404 })
    }

    // Check if user is already a member
    const existingMember = await prisma.cooperativeMember.findUnique({
      where: {
        userId_cooperativeId: {
          userId: dbUser.id,
          cooperativeId: cooperativeId,
        },
      },
    })

    if (existingMember) {
      return new NextResponse("User is already a member", { status: 400 })
    }

    // Create new member
    const member = await prisma.cooperativeMember.create({
      data: {
        userId: dbUser.id,
        cooperativeId: cooperativeId,
        role: role || "MEMBER",
        status: "PENDING",
      },
      include: {
        cooperativeUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        cooperative: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error("[COOPERATIVE_MEMBERS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
} 