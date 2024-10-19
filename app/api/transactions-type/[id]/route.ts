import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single transaction type by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const transactionType = await prisma.transactionType.findUnique({
      where: { id: parseInt(params.id) },
    });
    if (!transactionType) {
      return NextResponse.json({ error: 'Transaction type not found' }, { status: 404 });
    }
    return NextResponse.json(transactionType);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching transaction type' }, { status: 500 });
  }
}

// UPDATE: Update a transaction type by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedTransactionType = await prisma.transactionType.update({
      where: { id: parseInt(params.id) },
      data: {
        name: body.name,
      },
    });
    return NextResponse.json(updatedTransactionType);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating transaction type' }, { status: 500 });
  }
}

// DELETE: Delete a transaction type by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.transactionType.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Transaction type deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting transaction type' }, { status: 500 });
  }
}