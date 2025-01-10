import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();

// READ: Get a single account transaction by ID

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const accountTransaction = await prisma.accountTransaction.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true, transactionType: true },
    });
    if (!accountTransaction) {
      return NextResponse.json({ error: 'Account transaction not found' }, { status: 404 });
    }
    return NextResponse.json(accountTransaction);
  } catch (error) {
    console.error('Error fetching account transaction:', error);
    return NextResponse.json({ error: 'Error fetching account transaction' }, { status: 500 });
  }
}

// UPDATE: Update an account transaction by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedAccountTransaction = await prisma.accountTransaction.update({
      where: { id: parseInt(params.id) },
      data: {
        amount: body.amount,
        referenceNumber: body.referenceNumber,
      },
    });
    return NextResponse.json(updatedAccountTransaction);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating account transaction' }, { status: 500 });
  }
}

// DELETE: Delete an account transaction by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.accountTransaction.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Account transaction deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting account transaction' }, { status: 500 });
  }
}