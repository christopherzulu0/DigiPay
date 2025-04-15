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

    // Get total members
    const totalMembers = await prisma.cooperativeMember.count({
      where: {
        cooperativeId: cooperativeId,
      },
    })

    // Get active members (APPROVED status)
    const activeMembers = await prisma.cooperativeMember.count({
      where: {
        cooperativeId: cooperativeId,
        status: "APPROVED",
      },
    })

    // Get new members this month
    const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    const newThisMonth = await prisma.cooperativeMember.count({
      where: {
        cooperativeId: cooperativeId,
        joinedDate: {
          gte: firstDayOfMonth,
        },
      },
    })

    // Get average contribution per member
    const totalContributions = await prisma.contribution.aggregate({
      where: {
        cooperativeId: cooperativeId,
      },
      _sum: {
        amount: true,
      },
    })

    const averageContribution = totalContributions._sum.amount 
      ? totalContributions._sum.amount / activeMembers 
      : 0

    return NextResponse.json({
      totalMembers,
      activeMembers,
      newThisMonth,
      averageContribution,
    })
  } catch (error) {
    console.error("[COOPERATIVE_STATISTICS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch cooperative statistics" }, { status: 500 })
  }
} 