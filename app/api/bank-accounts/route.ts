import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new bank account
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: body.userId,
        accountName: body.accountName,
        accountNumber: body.accountNumber,
        bankName: body.bankName,
        sortCode: body.sortCode,
      },
    });
    return NextResponse.json(bankAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating bank account' }, { status: 500 });
  }
}

// READ: Get all bank accounts
export async function GET() {
  try {
    const bankAccounts = await prisma.bankAccount.findMany({
      include: { user: true },
    });
    return NextResponse.json(bankAccounts);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching bank accounts' }, { status: 500 });
  }
}