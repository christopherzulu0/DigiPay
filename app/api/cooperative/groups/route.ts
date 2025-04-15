import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const { name, description, groupRules, monthlyContribution, minContribution, loanInterestRate, image } = await req.json()

    // Validate required fields
    if (!name || !description || !groupRules || !monthlyContribution || !image) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const group = await prisma.cooperative.create({
      data: {
        name,
        description,
        monthlyContribution: Number(monthlyContribution),
        minContribution: minContribution ? Number(minContribution) : 0,
        loanInterestRate: loanInterestRate ? Number(loanInterestRate) : 0,
        groupRules: groupRules, // Make sure this field is named correctly in your Prisma schema
        image,
        createdById: user.id,
        members: {
          create: {
            userId: user.id,
            status: "APPROVED",
          }
        }
      }
    })

    return NextResponse.json(group)
  } catch (error) {
    console.error("Error creating group:", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json(
      { error: "Failed to create group", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the current user
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      select: {
        id: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if the user has any pending join requests
    const pendingRequest = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: 'PENDING'
      },
      select: {
        cooperativeId: true
      }
    });

    // Get all cooperatives that allow new members
    const cooperatives = await prisma.cooperative.findMany({
      where: {
        allowNewMembers: true
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json({
      groups: cooperatives,
      pendingRequest: pendingRequest
    });
  } catch (error) {
    console.error('Error fetching cooperatives:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cooperatives' },
      { status: 500 }
    );
  }
}