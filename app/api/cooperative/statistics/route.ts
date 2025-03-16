import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [totalMembers, activeMembers, inactiveMembers] = await Promise.all([
      prisma.cooperativeMember.count(),
      prisma.cooperativeMember.count({
        where: { status: "APPROVED" }
      }),
      prisma.cooperativeMember.count({
        where: { 
          OR: [
            { status: "REJECTED" },
            { status: "BANNED" }
          ]
        }
      })
    ])

    // Calculate growth
    const lastMonthMembers = await prisma.cooperativeMember.count({
      where: {
        createdAt: {
          lt: new Date(new Date().setMonth(new Date().getMonth() - 1))
        }
      }
    })

    const growth = lastMonthMembers ? ((totalMembers - lastMonthMembers) / lastMonthMembers) * 100 : 0

    return NextResponse.json({
      totalMembers,
      activeMembers,
      inactiveMembers,
      growth: growth.toFixed(1),
      newThisMonth: totalMembers - lastMonthMembers
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch statistics" }, { status: 500 })
  }
} 