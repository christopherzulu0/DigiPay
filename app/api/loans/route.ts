import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth} from '@clerk/nextjs/server'
// READ: Get all loans or user-specific loans
export async function GET() {
  try {
    const session = await auth();

    if (!session || session.sessionId === null) {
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

    const loanApplications = await prisma.loanApplication.findMany({
     // where:{
     //   status:'Approved',
     // },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            clerkUserId:true,
            kyc: {
              select: {
                id: true,
                idImage: true,
                idNumber: true,
                payslips: true,
                bankStatements: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        },
        loan: {
          select: {
            name: true,
            amount: true,
            duration: true,
            percentage: true
          }
        },
        creditRating: {
          select: {
            ratingLevel: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        applicationDate: 'desc'
      }
    });

    return NextResponse.json(loanApplications);
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loan applications' },
      { status: 500 }
    );
  }
}

// CREATE: Create a new loan application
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


    const body = await request.json();
    
 // Fetch the loan details
 const loan = await prisma.loan.findUnique({
  where: { id: body.loanId }
});
console.log('Loan details:', loan); // Log the loan details

if (!loan) {
  return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
}




   

    // Calculate the total amount including interest
const totalAmount = body.amount * (1 + (loan.percentage / 100) * (body.duration / 12));

    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user?.id,
        loanId: body.loanId,
        loanType: body.loanType,
        amount: body.amount,
        duration: body.duration,
        remainingBalance: totalAmount,
        purpose: body.purpose,
        status: 'PENDING',
      },
      include: {
        loan: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            kyc: {
              select: {
                id: true,
                idImage: true,
                idNumber: true,
                payslips: true,
                bankStatements: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        }
      }
    });

    // Create notification for loan approvers
    await prisma.notification.create({
      data: {
        userId: user?.id,
        type: 'LOAN_APPLICATION',
        message: `New loan application received from ${user?.firstName}`,
        status: 'UNREAD'
      }
    });

    return NextResponse.json({
      success: true,
      data: loanApplication
    });
  } catch (error) {
    console.error('Error creating loan application:', error);
    return NextResponse.json(
      { error: 'Failed to create loan application' },
      { status: 500 }
    );
  }
}