import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/auth';

// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        memberId: true,
        status: true,
        role: true,
        joinedDate: true,
      },
    });
    return user;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
}

// CREATE: Create a new loan application
export async function POST(request: Request) {
  try {
    // Authenticate the user
    const { userId } = auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user data using the Clerk user ID
    const user = await getUserData(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();

    // Validate required fields and their types
    if (!body.loanId || !body.amount || !body.duration || 
        typeof body.amount !== 'number' || 
        typeof body.duration !== 'number') {
      return NextResponse.json(
        { error: 'Invalid or missing required fields: loanId, amount, duration' },
        { status: 400 }
      );
    }

    // Fetch the loan details
    const loan = await prisma.loan.findUnique({
      where: { id: body.loanId },
    });

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
    }

    // Create a credit rating with proper type handling
    const creditRating = await prisma.creditRating.create({
      data: {
        userId: user.id,
        ratingLevel: 'Pending',
        salaryAmount: Number(body.salaryAmount) || 0,
        salaryDeductions: Number(body.salaryDeductions) || 0,
        rentalIncome: Number(body.rentalIncome) || 0,
        otherIncome: Number(body.otherIncome) || 0,
        incomeProof: String(body.incomeProof || ''),
        ratingDate: new Date(),
      },
    });

    // Calculate the total amount including interest
    const totalAmount = Number(
      (body.amount * (1 + (loan.percentage / 100) * (body.duration / 12))).toFixed(2)
    );

    // Create the loan application
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user.id,
        loanId: body.loanId,
        amount: body.amount,
        duration: body.duration,
        remainingBalance: totalAmount,
        creditRatingId: creditRating.id,
        status: 'Pending',
        applicationDate: new Date(),
      },
      include: {
        loan: true,
        creditRating: true,
      },
    });

    return NextResponse.json(loanApplication);
  } catch (error) {
    console.error('Error creating loan application:', error);
    if (error instanceof Error) {
      return NextResponse.json(
        { error: `Failed to create loan application: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// READ: Get loan applications for the current user
export async function GET(request: Request) {
  try {
    // Authenticate the user
    const userId  = auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user data using the Clerk user ID
    const user = await getUserData((await userId).userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch loan applications for the user
    const loanApplications = await prisma.loanApplication.findMany({
      where: { userId: user.id },
      include: {
        loan: true,
        user: {
          select: {
            id: true,
            clerkUserId: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        creditRating: true,
      },
      orderBy: { applicationDate: 'desc' },
    });

    return NextResponse.json(loanApplications);
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    if (error instanceof Error) {
      return NextResponse.json(
        { error: `Failed to fetch loan applications: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}