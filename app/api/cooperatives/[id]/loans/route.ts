import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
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
    })

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 })
    }

    // Get the cooperative ID from the URL params
    const cooperativeId = parseInt(params.id)
    if (isNaN(cooperativeId)) {
      return NextResponse.json({ error: "Invalid cooperative ID" }, { status: 400 })
    }

    // Get the cooperative
    const cooperative = await prisma.cooperative.findUnique({
      where: {
        id: cooperativeId,
      },
    })

    if (!cooperative) {
      return NextResponse.json({ error: "Cooperative not found" }, { status: 404 })
    }

    // Get all loans for the cooperative
    const loans = await prisma.loanApplication.findMany({
      where: {
        cooperativeId: cooperativeId,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        applicationDate: 'desc',
      },
    })

    // Format the loans data
    const formattedLoans = loans.map(loan => ({
      id: loan.id.toString(),
      member: `${loan.user.firstName} ${loan.user.lastName}`,
      amount: loan.amount,
      date: loan.applicationDate.toISOString(),
      duration: `${loan.duration} months`,
      status: loan.status,
      remainingBalance: loan.remainingBalance || loan.amount,
    }))

    return NextResponse.json(formattedLoans)
  } catch (error) {
    console.error("[COOPERATIVE_LOANS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch loans" }, { status: 500 })
  }
} 