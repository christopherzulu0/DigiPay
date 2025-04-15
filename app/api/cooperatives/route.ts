import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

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
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const search = searchParams.get("search")
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")

    const where = {
      ...(status && status !== "all" && { status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const [cooperatives, total] = await Promise.all([
      prisma.cooperative.findMany({
        where,
        include: {
          members: {
            include: {
              cooperativeUser: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          createdBy: {
            select: {
              id: true,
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
    console.error("Error fetching cooperatives:", error)
    return NextResponse.json({ error: "Failed to fetch cooperatives" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    const data = await req.json()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the current user
    const currentUser = await prisma.user.findUnique({
      where: { clerkUserId: userId }
    })

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Create the cooperative
    const cooperative = await prisma.cooperative.create({
      data: {
        name: data.name,
        description: data.description,
        groupRules: data.rules,
        monthlyContribution: data.minContribution,
        image: data.image,
        maxMembers: data.maxMembers,
        minContribution: data.minContribution,
        loanInterestRate: data.loanInterestRate,
        allowNewMembers: data.allowNewMembers,
        requireKYC: data.requireKYC,
        createdById: currentUser.id
      }
    })

    // Create the admin member
    const adminUser = await prisma.user.findUnique({
      where: { email: data.adminEmail }
    })

    if (adminUser) {
      await prisma.cooperativeMember.create({
        data: {
          userId: adminUser.id,
          cooperativeId: cooperative.id,
          role: data.adminRole,
          status: "APPROVED"
        }
      })
    }

    // Log the activity
    await prisma.activity.create({
      data: {
        userId: currentUser.id,
        cooperativeId: cooperative.id,
        type: "SETTINGS",
        action: "CREATE_COOPERATIVE",
        details: `Created new cooperative: ${cooperative.name}`
      }
    })

    return NextResponse.json(cooperative)
  } catch (error) {
    console.error("Error creating cooperative:", error)
    return NextResponse.json(
      { error: "Failed to create cooperative" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const cooperative = await prisma.cooperative.update({
      where: { id: body.id },
      data: {
        name: body.name,
        description: body.description,
        monthlyContribution: body.monthlyContribution,
        maxMembers: body.maxMembers,
        minContribution: body.minContribution,
        loanInterestRate: body.loanInterestRate,
        allowNewMembers: body.allowNewMembers,
        requireKYC: body.requireKYC,
      },
    })
    return NextResponse.json(cooperative)
  } catch (error) {
    console.error("Error updating cooperative:", error)
    return NextResponse.json({ error: "Failed to update cooperative" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    
    if (!id) {
      return NextResponse.json({ error: "Cooperative ID is required" }, { status: 400 })
    }

    await prisma.cooperative.delete({
      where: { id: parseInt(id) },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting cooperative:", error)
    return NextResponse.json({ error: "Failed to delete cooperative" }, { status: 500 })
  }
} 