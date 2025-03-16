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

    // Get the user from the database with their role
    const user = await prisma.user.findFirst({
      where: { 
        clerkUserId: userId 
      },
      select: {
        id: true,
        memberId: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get user's cooperative membership
    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED"
      },
      select: { 
        cooperativeId: true,
        cooperative: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found or membership not approved" }, { status: 404 })
    }

    // Define the query based on user role
    const isAdminOrApprover = user.role === 'ADMIN' || user.role === 'GROUP_ADMIN'
    
    // Get all loans for members in the same cooperative
    const loans = await prisma.loanApplication.findMany({
      where: {
        user: {
          cooperatives: {
            some: {
              cooperativeId: membership.cooperativeId,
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
            email: true,
          },
        },
        loan: {
          select: {
            id: true,
            categoryId: true,
            name: true,
            amount: true,
            duration: true,
            percentage: true,
            description: true,
          },
        },
        transactions: {
          select: {
            amount: true,
            transactionDate: true,
          },
          orderBy: {
            transactionDate: 'desc',
          },
        },
      },
      orderBy: {
        applicationDate: 'desc',
      },
    })

    // Transform the data to match the expected format
    const transformedLoans = loans.map(loan => {
      // Calculate payment schedule based on loan details
      const totalAmount = loan.amount * (1 + (loan.loan.percentage / 100))
      const monthlyPayment = totalAmount / loan.duration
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
        applicationDate: loan.applicationDate.toISOString(),
        approvedAt: loan.approvedAt?.toISOString(),
        lastPaymentDate: loan.lastPaymentDate?.toISOString(),
        paymentSchedule,
        loan: {
          ...loan.loan,
        },
        user: isAdminOrApprover ? loan.user : undefined, // Only include user details for admin/approver
      }
    })

    return NextResponse.json({
      cooperative: membership.cooperative,
      user,
      loans: transformedLoans,
    })
  } catch (error) {
    console.error("[COOPERATIVE_LOANS_HISTORY_GET]", error)
    return NextResponse.json({ 
      error: "Failed to fetch cooperative loan history",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
} 