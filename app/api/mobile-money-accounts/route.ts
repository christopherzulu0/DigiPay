import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new mobile money account
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mobileMoneyAccount = await prisma.mobileMoneyAccount.create({
      data: {
        userId: body.userId,
        network: body.network,
        accountNumber: body.accountNumber,
      },
    });
    return NextResponse.json(mobileMoneyAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating mobile money account' }, { status: 500 });
  }
}

// READ: Get all mobile money accounts
export async function GET() {
  try {
    const mobileMoneyAccounts = await prisma.mobileMoneyAccount.findMany({
      include: { user: true },
    });
    return NextResponse.json(mobileMoneyAccounts);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching mobile money accounts' }, { status: 500 });
  }
}