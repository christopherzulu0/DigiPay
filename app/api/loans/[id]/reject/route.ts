import { NextResponse } from 'next/server'

import { prisma } from "@/lib/prisma"
import {auth} from "@clerk/nextjs/server";

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,

      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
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