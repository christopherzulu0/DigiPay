import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { loanApplicationId } = await req.json()

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get loan application
    const loanApplication = await prisma.loanApplication.findFirst({
      where: {
        id: loanApplicationId,
        status: 'PENDING'
      },
      include: {
        loan: true // Include loan details to get interest rate
      }
    })

    if (!loanApplication) {
      return NextResponse.json({ error: 'Loan application not found or not pending' }, { status: 404 })
    }

    // Calculate total loan amount including interest
    const totalAmount = loanApplication.amount * (1 + (loanApplication.loan.percentage / 100))

    // Update loan application
    const updatedLoan = await prisma.loanApplication.update({
      where: { id: loanApplicationId },
      data: {
        status: 'APPROVED',
        approvedById: user.id,
        approvedAt: new Date(),
        amountPaid: 0,
        remainingBalance: totalAmount // Set initial remaining balance
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Loan approved successfully',
      loanApplication: updatedLoan,
      totalAmount,
      remainingBalance: totalAmount
    })

  } catch (error) {
    console.error('Error approving loan:', error)
    return NextResponse.json(
      { error: 'Failed to approve loan' },
      { status: 500 }
    )
  }
} 