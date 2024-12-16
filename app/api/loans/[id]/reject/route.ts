import { NextResponse } from 'next/server'
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const loanId = parseInt(params.id)
    if (isNaN(loanId)) {
      return NextResponse.json({ error: "Invalid loan ID" }, { status: 400 })
    }

    // Update loan application status
    const updatedLoan = await prisma.loanApplication.update({
      where: { id: loanId },
      data: {
        status: 'REJECTED',
        approvedById: parseInt(session.user.id),
        approvedAt: new Date(),
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    // Create notification for the loan applicant
    await prisma.notification.create({
      data: {
        userId: updatedLoan.userId,
        type: 'LOAN_REJECTED',
        message: 'Your loan application has been rejected',
        status: 'UNREAD'
      }
    })

    return NextResponse.json(updatedLoan)
  } catch (error) {
    console.error('Error rejecting loan:', error)
    return NextResponse.json(
      { error: 'Failed to reject loan' },
      { status: 500 }
    )
  }
} 