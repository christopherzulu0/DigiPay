import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

// Static payment gateways
const PAYMENT_GATEWAYS = {
  BANK: "bank",
  CASH: "cash",
  MOBILE_MONEY: "mobile_money",
  CARD: "card",
} as const

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const group = searchParams.get("group") || "all"
    const category = searchParams.get("category") || "all"
    const status = searchParams.get("status") || "all"
    const gateway = searchParams.get("gateway") || "all"
    const fromDate = searchParams.get("fromDate")
    const toDate = searchParams.get("toDate")

    // Build where clause for filtering
    const where: any = {}

    if (group !== "all") {
      where.cooperativeId = parseInt(group)
    }

    if (category !== "all") {
      where.category = category
    }

    if (status !== "all") {
      where.status = status
    }

    if (gateway !== "all") {
      where.paymentMethod = gateway
    }

    if (fromDate && toDate) {
      where.contributionDate = {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      }
    }

    const [contributions, total] = await Promise.all([
      prisma.contribution.findMany({
        where,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          cooperative: {
            select: {
              name: true,
            },
          },
          accountTransaction: {
            select: {
              referenceNumber: true,
            },
          },
        },
        orderBy: {
          contributionDate: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.contribution.count({ where }),
    ])

    const formattedContributions = contributions.map((contribution) => ({
      id: `PMT-IN-${contribution.id}`,
      date: contribution.contributionDate.toISOString(),
      amount: contribution.amount,
      status: contribution.status.toLowerCase(),
      category: contribution.category || "contribution",
      gateway: contribution.paymentMethod || PAYMENT_GATEWAYS.CASH,
      group: contribution.cooperative.name,
      payer: `${contribution.user.firstName} ${contribution.user.lastName}`,
      reference: contribution.accountTransaction?.referenceNumber || `CONT-${contribution.id}`,
      description: `Payment for ${contribution.category || "contribution"}`,
      payerAvatar: null,
    }))

    return NextResponse.json({
      payments: formattedContributions,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("Error fetching contributions:", error)
    return NextResponse.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    )
  }
} 