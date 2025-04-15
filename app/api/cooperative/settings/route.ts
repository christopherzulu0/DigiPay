import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await auth()

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperative: true }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (!user.cooperatives || user.cooperatives.length === 0) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperative = user.cooperatives[0].cooperative

    if (!cooperative) {
      return NextResponse.json({ error: "Settings not found" }, { status: 404 })
    }

    const settings = {
      id: cooperative.id,
      name: cooperative.name,
      description: cooperative.description,
      monthlyContribution: cooperative.monthlyContribution,
      minContribution: cooperative.minContribution,
      loanInterestRate: cooperative.loanInterestRate,
      groupRules: cooperative.groupRules,
      image: cooperative.image
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Error in GET /api/settings:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: "An unexpected error occurred" }, 
      { status: 500 }
    )
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth()

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (!user.cooperatives || user.cooperatives.length === 0) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = user.cooperatives[0].cooperativeId
    const settings = await req.json()

    // Validate settings object
    const allowedFields = [
      "name",
      "description",
      "monthlyContribution",
      "minContribution",
      "loanInterestRate",
      "groupRules",
      "image"
    ] as const

    const validatedSettings: Record<string, unknown> = {}

    for (const key of allowedFields) {
      if (key in settings) {
        validatedSettings[key] = settings[key]
      }
    }

    const updatedSettings = await prisma.cooperative.update({
      where: { id: cooperativeId },
      data: validatedSettings
    })

    return NextResponse.json(updatedSettings)
  } catch (error) {
    console.error("Error in PUT /api/settings:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: "An unexpected error occurred" }, 
      { status: 500 }
    )
  }
}

