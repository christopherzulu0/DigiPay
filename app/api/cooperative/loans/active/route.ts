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
          select: { cooperativeId: true }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    const cooperativeId = user.cooperatives[0].cooperativeId

    // Get active loans for the cooperative
    const activeLoans = await prisma.loanApplication.findMany({
      where: {
        status: "APPROVED",
        user: {
          cooperatives: {
            some: {
              cooperativeId,
              status: "APPROVED"
            }
          }
        }
      },
      include: {
        user: {
          select: {
            id: true,
            memberId: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        loan: {
          select: {
            id: true,
            categoryId: true,
            name: true,
            amount: true,
            duration: true,
            percentage: true,
            description: true
          }
        },
        transactions: {
          select: {
            amount: true,
            transactionDate: true
          },
          orderBy: {
            transactionDate: 'desc'
          }
        }
      }
    })

    // Transform loans to include payment schedule and amounts
    const transformedLoans = activeLoans.map(loan => {
      const totalAmount = loan.amount * (1 + (loan.loan.percentage / 100))
      const monthlyPayment = totalAmount / loan.duration
      const amountPaid = loan.transactions.reduce((sum, t) => sum + t.amount, 0)
      const remainingBalance = totalAmount - amountPaid

      // Calculate payment schedule
      const paymentSchedule = Array.from({ length: loan.duration }, (_, index) => {
        const dueDate = new Date(loan.applicationDate)
        dueDate.setMonth(dueDate.getMonth() + index + 1)
        return {
          dueDate: dueDate.toISOString(),
          amount: monthlyPayment,
          status: "PENDING"
        }
      })

      return {
        ...loan,
        amountPaid,
        remainingBalance,
        paymentSchedule,
        applicationDate: loan.applicationDate.toISOString(),
        approvedAt: loan.approvedAt?.toISOString(),
        lastPaymentDate: loan.lastPaymentDate?.toISOString()
      }
    })

    return NextResponse.json(transformedLoans)
  } catch (error) {
    console.error("[ACTIVE_LOANS_GET]", error)
    return NextResponse.json({ error: "Failed to fetch active loans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { loanId, amount } = body

    if (!loanId || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid payment details" }, { status: 400 })
    }

    // Get user and check cooperative membership
    const user = await prisma.user.findFirst({
      where: { clerkUserId: userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    })

    if (!user?.cooperatives?.[0]?.cooperativeId) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    // Process payment in a transaction
    const payment = await prisma.$transaction(async (prisma) => {
      // Create payment transaction
      const transaction = await prisma.loanTransaction.create({
        data: {
          loanApplicationId: loanId,
          amount,
          transactionDate: new Date(),
          type: "PAYMENT"
        }
      })

      // Update loan application
      const loan = await prisma.loanApplication.findUnique({
        where: { id: loanId },
        include: {
          loan: true,
          transactions: true
        }
      })

      if (!loan) {
        throw new Error("Loan not found")
      }

      const totalAmount = loan.amount * (1 + (loan.loan.percentage / 100))
      const totalPaid = loan.transactions.reduce((sum, t) => sum + t.amount, 0) + amount

      // Update loan status if fully paid
      if (totalPaid >= totalAmount) {
        await prisma.loanApplication.update({
          where: { id: loanId },
          data: {
            status: "PAID",
            lastPaymentDate: new Date()
          }
        })
      } else {
        await prisma.loanApplication.update({
          where: { id: loanId },
          data: { lastPaymentDate: new Date() }
        })
      }

      return transaction
    })

    return NextResponse.json({
      message: "Payment processed successfully",
      payment
    })
  } catch (error) {
    console.error("[LOAN_PAYMENT_POST]", error)
    return NextResponse.json({ error: "Failed to process payment" }, { status: 500 })
  }
} 