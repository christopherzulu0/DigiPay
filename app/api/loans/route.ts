import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import authConfig from '@/app/api/auth/auth-config';

// READ: Get all loans or user-specific loans
export async function GET() {
  try {
    const session = await getServerSession(authConfig);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const loanApplications = await prisma.loanApplication.findMany({
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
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
    const session = await getServerSession(authConfig);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
        userId: parseInt(session.user.id),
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
        userId: parseInt(session.user.id),
        type: 'LOAN_APPLICATION',
        message: `New loan application received from ${session.user.name}`,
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