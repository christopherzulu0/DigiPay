import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"

export async function POST(request: Request) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const body = await request.json()

    // Create the loan application
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: parseInt(session.user.id),
        loanType: body.loanType,
        amount: body.amount,
        duration: body.duration,
        purpose: body.purpose,
        status: 'PENDING',
        applicationDate: new Date(),
      },
    })

    // Create a notification for loan approvers
    await prisma.notification.create({
      data: {
        userId: parseInt(session.user.id),
        type: 'LOAN_APPLICATION',
        message: `New loan application received from ${session.user.name}`,
        status: 'UNREAD',
      },
    })

    return NextResponse.json({
      success: true,
      data: loanApplication,
    })

  } catch (error) {
    console.error('Error creating loan application:', error)
    return NextResponse.json(
      { error: 'Failed to submit loan application' },
      { status: 500 }
    )
  }
} 