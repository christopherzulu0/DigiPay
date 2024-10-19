import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single credit rating by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const creditRating = await prisma.creditRating.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!creditRating) {
      return NextResponse.json({ error: 'Credit rating not found' }, { status: 404 });
    }
    return NextResponse.json(creditRating);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching credit rating' }, { status: 500 });
  }
}

// UPDATE: Update a credit rating by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedCreditRating = await prisma.creditRating.update({
      where: { id: parseInt(params.id) },
      data: {
        ratingLevel: body.ratingLevel,
        incomeProof: body.incomeProof,
        rentalIncome: body.rentalIncome,
        lastUpdated: new Date(),
      },
    });
    return NextResponse.json(updatedCreditRating);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating credit rating' }, { status: 500 });
  }
}

// DELETE: Delete a credit rating by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.creditRating.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Credit rating deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting credit rating' }, { status: 500 });
  }
}