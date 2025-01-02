import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import authConfig from '@/app/api/auth/auth-config';

// CREATE: Create a new loan application
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authConfig);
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

    // Fetch the loan details
    const loan = await prisma.loan.findUnique({
      where: { id: body.loanId }
    });

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
    }

    // Create a credit rating first
    const creditRating = await prisma.creditRating.create({
      data: {
        userId: user.id,
        ratingLevel: 'Pending',
        salaryAmount: body.salaryAmount || 0,
        salaryDeductions: body.salaryDeductions || 0,
        rentalIncome: body.rentalIncome || 0,
        otherIncome: body.otherIncome || 0,
        incomeProof: body.incomeProof || '',
        ratingDate: new Date()
      }
    });

    // Calculate the total amount including interest
    const totalAmount = body.amount * (1 + (loan.percentage / 100) * (body.duration / 12));

    // Then create the loan application
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user.id,
        loanId: body.loanId,
        amount: body.amount,
        duration: body.duration,
        remainingBalance: totalAmount, // Use the calculated total amount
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
    const session = await getServerSession(authConfig);
    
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
        creditRating: true
      },
      orderBy: { applicationDate: 'desc' }
    });

    return NextResponse.json(loanApplications);
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    return NextResponse.json({ error: 'Error fetching loan applications' }, { status: 500 });
  }
}

