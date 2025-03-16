import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { 
            cooperativeId: true,
            role: true
          }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const { cooperativeId, role } = user.cooperatives[0]
    const isAdminOrApprover = role === 'ADMIN' || role === 'GROUP_ADMIN'

    // Get all payments for the cooperative
    const payments = await prisma.contribution.findMany({
      where: {
        cooperativeId,
        ...(isAdminOrApprover ? {} : { userId: user.id }) // If not admin, only show user's payments
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberId: true
          }
        }
      },
      orderBy: {
        contributionDate: 'desc'
      }
    })

    // Transform dates to ISO strings
    const transformedPayments = payments.map(payment => ({
      ...payment,
      contributionDate: payment.contributionDate.toISOString(),
      approvedAt: payment.approvedAt?.toISOString(),
      createdAt: payment.createdAt.toISOString(),
      updatedAt: payment.updatedAt.toISOString()
    }))

    return NextResponse.json({
      payments: transformedPayments,
      isAdmin: isAdminOrApprover
    })
  } catch (error) {
    console.error("[MEMBER_PAYMENTS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { amount, type, description, memberId } = body

    if (!amount || !type || !memberId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { 
            cooperativeId: true,
            role: true
          }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const { cooperativeId, role } = user.cooperatives[0]
    const isAdminOrApprover = role === 'ADMIN' || role === 'GROUP_ADMIN'

    // Check if user has permission to create payment for other members
    if (!isAdminOrApprover && memberId !== user.id) {
      return NextResponse.json({ error: "Unauthorized to create payment for other members" }, { status: 403 })
    }

    // Process payment in a transaction
    const payment = await prisma.$transaction(async (prisma) => {
      // Create the contribution record
      const contribution = await prisma.contribution.create({
        data: {
          userId: memberId,
          cooperativeId,
          amount,
          type,
          notes: description,
          contributionDate: new Date(),
          status: isAdminOrApprover ? "APPROVED" : "PENDING",
          ...(isAdminOrApprover ? {
            approvedById: user.id,
            approvedAt: new Date()
          } : {})
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              memberId: true
            }
          }
        }
      })

      // If approved, update cooperative balance
      if (isAdminOrApprover) {
        await prisma.cooperative.update({
          where: { id: cooperativeId },
          data: { balance: { increment: amount } }
        })
      }

      return contribution
    })

    return NextResponse.json({
      message: isAdminOrApprover ? "Payment processed successfully" : "Payment submitted for approval",
      payment
    })
  } catch (error) {
    console.error("[MEMBER_PAYMENT_POST]", error)
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 })
  }
} 