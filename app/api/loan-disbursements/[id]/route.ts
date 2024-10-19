import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single loan disbursement by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const loanDisbursement = await prisma.loanDisbursement.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        loanApplication: {
          include: {
            user: true,
            loan: true,
          },
        },
        approvedBy: true,
      },
    });
    if (!loanDisbursement) {
      return NextResponse.json({ error: 'Loan disbursement not found' }, { status: 404 });
    }
    return NextResponse.json(loanDisbursement);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan disbursement' }, { status: 500 });
  }
}

// UPDATE: Update a loan disbursement by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedLoanDisbursement = await prisma.loanDisbursement.update({
      where: { id: parseInt(params.id) },
      data: {
        amountDisbursed: body.amountDisbursed,
        disbursementDate: body.disbursementDate ? new Date(body.disbursementDate) : undefined,
        approvedById: body.approvedById,
        otpSent: body.otpSent,
        status: body.status,
      },
    });
    return NextResponse.json(updatedLoanDisbursement);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan disbursement' }, { status: 500 });
  }
}

// DELETE: Delete a loan disbursement by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.loanDisbursement.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan disbursement deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan disbursement' }, { status: 500 });
  }
}