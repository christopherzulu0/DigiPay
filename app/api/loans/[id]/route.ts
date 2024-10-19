import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single loan by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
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
export async function PUT(request: Request, { params }: { params: { id: string } }) {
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
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.loan.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan' }, { status: 500 });
  }
}