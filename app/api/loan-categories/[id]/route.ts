import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';




// READ: Get a single loan category by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const loanCategory = await prisma.loanCategory.findUnique({
      where: { id: parseInt(params.id) },
      include: { loans: true },
    });
    if (!loanCategory) {
      return NextResponse.json({ error: 'Loan category not found' }, { status: 404 });
    }
    return NextResponse.json(loanCategory);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan category' }, { status: 500 });
  }
}

// UPDATE: Update a loan category by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedLoanCategory = await prisma.loanCategory.update({
      where: { id: parseInt(params.id) },
      data: {
        name: body.name,
      },
    });
    return NextResponse.json(updatedLoanCategory);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan category' }, { status: 500 });
  }
}

// DELETE: Delete a loan category by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.loanCategory.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan category deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan category' }, { status: 500 });
  }
}