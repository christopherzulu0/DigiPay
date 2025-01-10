import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import {auth} from '@clerk/nextjs/server'

const prisma = new PrismaClient();

// READ: Get a single bank account by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {

  const session = await auth();

  if (!session || session.userId === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let user = await prisma.user.findUnique({
    where:{
      clerkUserId: session.userId
    }
  })

  const params = await props.params;
  try {
    const bankAccount = await prisma.bankAccount.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!bankAccount) {
      return NextResponse.json({ error: 'Bank account not found' }, { status: 404 });
    }
    return NextResponse.json(bankAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching bank account' }, { status: 500 });
  }
}

// UPDATE: Update a bank account by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedBankAccount = await prisma.bankAccount.update({
      where: { id: parseInt(params.id) },
      data: {
        accountName: body.accountName,
        accountNumber: body.accountNumber,
        bankName: body.bankName,
        sortCode: body.sortCode,
      },
    });
    return NextResponse.json(updatedBankAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating bank account' }, { status: 500 });
  }
}

// DELETE: Delete a bank account by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.bankAccount.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Bank account deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting bank account' }, { status: 500 });
  }
}