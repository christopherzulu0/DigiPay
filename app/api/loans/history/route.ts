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

    // Define the query based on user role
    const isAdminOrApprover = user.role === 'ADMIN' || user.role === 'GROUP_ADMIN' || user.role === 'LOAN_ADMIN';
    const whereClause = isAdminOrApprover ? {} : { userId: user.id };

    // Get loans based on user role
    const loans = await prisma.loanApplication.findMany({
      where: whereClause,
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
      user,
      loans: transformedLoans,
    })
  } catch (error) {
    console.error("[LOANS_HISTORY_GET]", error)
    return NextResponse.json({ 
      error: "Failed to fetch loan history",
      details: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { loanId: string } }
) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { loanId } = params

    if (!loanId) {
      return new NextResponse("Loan ID is required", { status: 400 })
    }

    // Get the user from the database
    const user = await prisma.user.findFirst({
      where: { 
         clerkUserId  : userId 
      },
    })

    if (!user) {
      return new NextResponse("User not found", { status: 404 })
    }

    // Delete the loan
    await prisma.loanApplication.delete({
      where: {
        id: parseInt(loanId),
        userId: user.id,
      },
    })

    return NextResponse.json({ message: "Loan deleted successfully" })
  } catch (error) {
    console.error("[LOAN_DELETE]", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
} 