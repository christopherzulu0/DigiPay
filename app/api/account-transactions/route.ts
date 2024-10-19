import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new account transaction
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const accountTransaction = await prisma.accountTransaction.create({
      data: {
        userId: body.userId,
        transactionTypeId: body.transactionTypeId,
        amount: body.amount,
        transactionDate: new Date(),
        referenceNumber: body.referenceNumber,
      },
    });
    return NextResponse.json(accountTransaction);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating account transaction' }, { status: 500 });
  }
}

// READ: Get all account transactions
export async function GET() {
  try {
    const accountTransactions = await prisma.accountTransaction.findMany({
      include: { user: true, transactionType: true },
    });
    return NextResponse.json(accountTransactions);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching account transactions' }, { status: 500 });
  }
}