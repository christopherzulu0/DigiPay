import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';


// READ: Get a single loan by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const loan = await prisma.loan.findUnique({
      where: { id: parseInt(params.id) },
      include: { category: true },
    });
    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
    }
    return NextResponse.json(loan);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan' }, { status: 500 });
  }
}

// UPDATE: Update a loan by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedLoan = await prisma.loan.update({
      where: { id: parseInt(params.id) },
      data: {
        name: body.name,
        amount: body.amount,
        duration: body.duration,
        percentage: body.percentage,
        description: body.description,
      },
    });
    return NextResponse.json(updatedLoan);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan' }, { status: 500 });
  }
}

// DELETE: Delete a loan by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.loan.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan' }, { status: 500 });
  }
}