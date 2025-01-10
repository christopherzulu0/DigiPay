import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {auth} from '@clerk/nextjs/server'

// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {

  const users = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      id:true,
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return users;
}


export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session || !session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from email
    let user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: user?.id,
        accountName: body.accountName,
        accountNumber: body.accountNumber,
        bankName: body.bankName,
        sortCode: body.sortCode,
      },
    });
    return NextResponse.json(bankAccount);
  } catch (error) {
    console.error('Error creating bank account:', error);
    return NextResponse.json({ error: 'Error creating bank account' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from email
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get only the user's bank accounts
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: user?.id },
    });
    return NextResponse.json(bankAccounts);
  } catch (error) {
    console.error('Error fetching bank accounts:', error);
    return NextResponse.json({ error: 'Error fetching bank accounts' }, { status: 500 });
  }
}