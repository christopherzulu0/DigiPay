import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// POST: Create a new bank account
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database using Clerk ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { accountName, accountNumber, bankId } = body;

    if (!accountName || !accountNumber || !bankId) {
      return NextResponse.json({ 
        error: 'Missing required fields: accountName, accountNumber, bankId' 
      }, { status: 400 });
    }

    // Get the bank details
    const bank = await prisma.bank.findUnique({
      where: { id: Number(bankId) }
    });

    if (!bank) {
      return NextResponse.json({ error: 'Bank not found' }, { status: 404 });
    }

    // Create bank account
    const bankAccount = await prisma.bankAccount.create({
      data: {
        accountName,
        accountNumber,
        userId: user.id,
        bankId: Number(bankId)
      }
    });

    return NextResponse.json({
      id: bankAccount.id,
      accountName: bankAccount.accountName,
      accountNumber: bankAccount.accountNumber,
      bankId: bankAccount.bankId,
      userId: bankAccount.userId,
      bankName: bank.name,
      sortCode: bank.sortCode
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return NextResponse.json({ error: 'Account number already exists' }, { status: 400 });
      }
    }
    console.error('Error creating bank account:', error);
    return NextResponse.json({ error: 'Error creating bank account' }, { status: 500 });
  }
}

// GET: Get all bank accounts for the current user
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database using Clerk ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const bankAccounts = await prisma.bankAccount.findMany({
      where: {
        userId: user.id
      },
      include: {
        bank: true
      },
      orderBy: {
        accountName: 'asc'
      }
    });

    // Transform the data to match the expected format
    const formattedAccounts = bankAccounts.map(account => ({
      id: account.id,
      accountName: account.accountName,
      accountNumber: account.accountNumber,
      bankName: account.bank.name,
      sortCode: account.bank.sortCode
    }));

    return NextResponse.json(formattedAccounts);
  } catch (error) {
    console.error('Error fetching bank accounts:', error);
    return NextResponse.json({ error: 'Error fetching bank accounts' }, { status: 500 });
  }
}