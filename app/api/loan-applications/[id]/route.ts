import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single loan application by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const loanApplication = await prisma.loanApplication.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        user: true,
        loan: true,
      },
    });
    if (!loanApplication) {
      return NextResponse.json({ error: 'Loan application not found' }, { status: 404 });
    }
    return NextResponse.json(loanApplication);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan application' }, { status: 500 });
  }
}

// UPDATE: Update a loan application by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedLoanApplication = await prisma.loanApplication.update({
      where: { id: parseInt(params.id) },
      data: {
        amountRequested: body.amountRequested,
        repaymentPeriod: body.repaymentPeriod,
        incomeProof: body.incomeProof,
        creditRating: body.creditRating,
        status: body.status,
      },
    });
    return NextResponse.json(updatedLoanApplication);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan application' }, { status: 500 });
  }
}

// DELETE: Delete a loan application by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.loanApplication.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan application deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan application' }, { status: 500 });
  }
}