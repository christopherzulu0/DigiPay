import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new loan application
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: body.userId,
        loanId: body.loanId,
        amountRequested: body.amountRequested,
        repaymentPeriod: body.repaymentPeriod,
        incomeProof: body.incomeProof,
        creditRating: body.creditRating,
        status: 'Pending',
        applicationDate: new Date(),
      },
    });
    return NextResponse.json(loanApplication);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan application' }, { status: 500 });
  }
}

// READ: Get all loan applications
export async function GET() {
  try {
    const loanApplications = await prisma.loanApplication.findMany({
      include: {
        user: true,
        loan: true,
      },
    });
    return NextResponse.json(loanApplications);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan applications' }, { status: 500 });
  }
}