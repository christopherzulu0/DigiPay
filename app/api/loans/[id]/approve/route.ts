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

    // First get the loan to access its amount
    const loan = await prisma.loanApplication.findUnique({
      where: { id: loanId },
      select: { amount: true }
    });

    if (!loan) {
      return NextResponse.json({ error: "Loan not found" }, { status: 404 });
    }

    // Update loan application status and set remainingBalance
    const updatedLoan = await prisma.loanApplication.update({
      where: { 
        id: loanId 
      },
      data: {
        status: 'APPROVED',
        approvedById: user?.id,
        approvedAt: new Date(),
        remainingBalance: loan.amount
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

    const userid = user?.id;
    // Create notification for the loan applicant
    await prisma.notification.create({
      data: {
        userId: updatedLoan.userId,
        type: 'LOAN_APPROVED',
        message: 'Your loan application has been approved',
        status: 'UNREAD'
      }
    })

    return NextResponse.json(updatedLoan)
  } catch (error) {
    console.error('Error approving loan:', error)
    return NextResponse.json(
      { error: 'Failed to approve loan', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
} 