import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

// GET endpoint to fetch super cooperative data
export async function GET(request: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      },
      include: {
        role: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    // Only allow SUPER_ADMIN to access this endpoint
    if (user.role?.name !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const search = searchParams.get("search")
    const status = searchParams.get("status")

    const where = {
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(status && status !== "all" && { status }),
    }

    const [cooperatives, total] = await Promise.all([
      prisma.cooperative.findMany({
        where,
        include: {
          _count: {
            select: {
              members: true,
              loans: true,
              contributions: true,
            },
          },
          createdBy: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.cooperative.count({ where }),
    ])

    return NextResponse.json({
      cooperatives,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("Error fetching super cooperative data:", error)
    return NextResponse.json(
      { error: "Failed to fetch super cooperative data" },
      { status: 500 }
    )
  }
}

// POST endpoint to perform super cooperative actions
export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the user from our database
    const user = await prisma.user.findFirst({
      where: {
        clerkUserId: userId,
      },
      include: {
        role: true
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    // Only allow SUPER_ADMIN to access this endpoint
    if (user.role?.name !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 })
    }

    const data = await req.json()
    const { action, cooperativeId, ...actionData } = data

    if (!action || !cooperativeId) {
      return NextResponse.json(
        { error: "Action and cooperative ID are required" },
        { status: 400 }
      )
    }

    let result

    switch (action) {
      case "UPDATE_STATUS":
        if (!actionData.status) {
          return NextResponse.json(
            { error: "Status is required for UPDATE_STATUS action" },
            { status: 400 }
          )
        }
        result = await prisma.cooperative.update({
          where: { id: cooperativeId },
          data: { status: actionData.status },
        })
        break

      case "UPDATE_SETTINGS":
        result = await prisma.cooperative.update({
          where: { id: cooperativeId },
          data: {
            allowNewMembers: actionData.allowNewMembers,
            requireKYC: actionData.requireKYC,
            maxMembers: actionData.maxMembers,
            minContribution: actionData.minContribution,
            loanInterestRate: actionData.loanInterestRate,
          },
        })
        break

      case "ASSIGN_ADMIN":
        if (!actionData.userId) {
          return NextResponse.json(
            { error: "User ID is required for ASSIGN_ADMIN action" },
            { status: 400 }
          )
        }
        result = await prisma.cooperativeMember.update({
          where: {
            userId_cooperativeId: {
              userId: actionData.userId,
              cooperativeId,
            },
          },
          data: { role: "GROUP_ADMIN" },
        })
        break

      default:
        return NextResponse.json(
          { error: "Invalid action specified" },
          { status: 400 }
        )
    }

    // Log the activity
    await prisma.activity.create({
      data: {
        userId: user.id,
        cooperativeId,
        type: "SUPER_ADMIN",
        action,
        details: `Super admin performed ${action} on cooperative ${cooperativeId}`,
      },
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error performing super cooperative action:", error)
    return NextResponse.json(
      { error: "Failed to perform super cooperative action" },
      { status: 500 }
    )
  }
} 