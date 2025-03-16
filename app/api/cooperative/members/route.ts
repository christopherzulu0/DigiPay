import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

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

    // Get membership growth data
    const membersData = await prisma.$queryRaw`
      SELECT 
        DATE_TRUNC('month', "joinedDate") as month,
        COUNT(*) as total_members
      FROM "CooperativeMember"
      WHERE 
        "cooperativeId" = ${cooperativeId}
        AND "status" = 'APPROVED'
        AND "joinedDate" >= ${startDate ? new Date(startDate) : new Date(0)}
        AND "joinedDate" <= ${endDate ? new Date(endDate) : new Date()}
      GROUP BY DATE_TRUNC('month', "joinedDate")
      ORDER BY month ASC
    `

    // Transform data for the chart
    const membershipData = membersData.map((item: any) => ({
      month: new Date(item.month).toLocaleString('default', { month: 'short' }),
      members: Number(item.total_members)
    }))

    return NextResponse.json(membershipData)
  } catch (error) {
    console.error("Error fetching membership data:", error)
    return NextResponse.json({ error: "Failed to fetch membership data" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { userId, role } = body

    if (!userId || !role) {
      return NextResponse.json(
        { error: "User ID and role are required" },
        { status: 400 }
      )
    }

    // Get the current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkUserId },
      select: {
        id: true,
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (!currentUser.cooperatives.length) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = currentUser.cooperatives[0].cooperativeId

    // Check if user is already a member
    const existingMember = await prisma.cooperativeMember.findFirst({
      where: {
        userId,
        cooperativeId
      }
    })

    if (existingMember) {
      return NextResponse.json(
        { error: "User is already a member of this cooperative" },
        { status: 400 }
      )
    }

    // Add user to cooperative
    const member = await prisma.cooperativeMember.create({
      data: {
        userId,
        cooperativeId,
        role,
        status: "APPROVED", // Directly approve the member
        joinedDate: new Date()
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    // Create activity log
    await prisma.activity.create({
      data: {
        userId: currentUser.id,
        cooperativeId,
        type: "MEMBER",
        action: "ADD",
        details: `Added ${member.user.firstName} ${member.user.lastName} as ${role}`
      }
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error("Error adding member:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to add member" },
      { status: 500 }
    )
  }
}

