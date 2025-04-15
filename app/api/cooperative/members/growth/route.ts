import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database using Clerk userId
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: clerkUserId,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    // Get the cooperative ID from the URL
    const url = new URL(req.url)
    const cooperativeId = parseInt(url.searchParams.get('cooperativeId') || '')
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Get the cooperative
    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
    });

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    // Get member growth data for the last 6 months
    const sixMonthsAgo = new Date(new Date().setMonth(new Date().getMonth() - 6))
    const memberGrowth = await prisma.cooperativeMember.groupBy({
      by: ['joinedDate'],
      where: {
        cooperativeId: cooperativeId,
        joinedDate: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        _all: true,
      },
    })

    // Format the data for the chart
    const formattedData = memberGrowth.map(item => ({
      month: new Date(item.joinedDate).toLocaleString('default', { month: 'short' }),
      members: item._count._all,
    }))

    return NextResponse.json(formattedData)
  } catch (error) {
    console.error("[MEMBER_GROWTH_GET]", error)
    return NextResponse.json({ error: "Failed to fetch member growth data" }, { status: 500 })
  }
} 