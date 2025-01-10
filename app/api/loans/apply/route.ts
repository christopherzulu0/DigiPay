import { NextResponse } from 'next/server'
import { prisma } from "@/lib/prisma"
import {auth} from "@clerk/nextjs/server";



export async function POST(request: Request) {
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
        firstName:true
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json()

    // Create the loan application
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user?.clerkUserId,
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
        userId: user?.clerkUserId,
        type: 'LOAN_APPLICATION',
        message: `New loan application received from ${user.firstName}`,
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