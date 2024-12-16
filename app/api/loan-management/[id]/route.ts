import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';


// READ: Get a single loan management record by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const loanManagement = await prisma.loanManagement.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!loanManagement) {
      return NextResponse.json({ error: 'Loan management record not found' }, { status: 404 });
    }
    return NextResponse.json(loanManagement);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan management record' }, { status: 500 });
  }
}

// UPDATE: Update a loan management record by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedLoanManagement = await prisma.loanManagement.update({
      where: { id: parseInt(params.id) },
      data: {
        amountApproved: body.amountApproved,
        interestRate: body.interestRate,
        tenure: body.tenure,
        status: body.status,
      },
    });
    return NextResponse.json(updatedLoanManagement);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan management record' }, { status: 500 });
  }
}

// DELETE: Delete a loan management record by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.loanManagement.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan management record deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan management record' }, { status: 500 });
  }
}