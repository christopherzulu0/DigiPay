import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

const prisma = new PrismaClient();

// CREATE: Create a new loan application
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the user ID from the session email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();

    // Create a credit rating first
    const creditRating = await prisma.creditRating.create({
      data: {
        userId: user.id,
        ratingLevel: 'Pending',
        salaryAmount: body.salaryAmount,
        salaryDeductions: body.salaryDeductions,
        rentalIncome: body.rentalIncome || 0,
        otherIncome: body.otherIncome || 0,
        incomeProof: body.incomeProof ? Buffer.from(body.incomeProof) : Buffer.from(''),
        ratingDate: new Date()
      }
    });

    // Then create the loan application
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user.id,
        loanId: body.loanId,
        amountRequested: body.amountRequested,
        repaymentPeriod: body.repaymentPeriod,
        incomeProof: body.incomeProof ? Buffer.from(body.incomeProof) : Buffer.from(''),
        creditRatingId: creditRating.id,
        status: 'Pending',
        applicationDate: new Date(),
      },
      include: {
        loan: true,
        creditRating: true
      }
    });

    return NextResponse.json(loanApplication);
  } catch (error) {
    console.error('Error creating loan application:', error);
    return NextResponse.json({ error: 'Error creating loan application' }, { status: 500 });
  }
}

// READ: Get loan applications for the current user
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First get the user ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Then get their loan applications
    const loanApplications = await prisma.loanApplication.findMany({
      where: { userId: user.id },
      include: {
        loan: true,
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        },
        accountTransactions: {
          select: {
            amount: true,
            transactionDate: true
          }
        }
      },
      orderBy: { applicationDate: 'desc' }
    });

    return NextResponse.json(loanApplications);
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    return NextResponse.json({ error: 'Error fetching loan applications' }, { status: 500 });
  }
}