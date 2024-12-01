import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

const prisma = new PrismaClient();

// CREATE: Create a new mobile money account
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const mobileMoneyAccount = await prisma.mobileMoneyAccount.create({
      data: {
        userId: user.id,
        network: body.network,
        accountNumber: body.accountNumber,
      },
    });
    return NextResponse.json(mobileMoneyAccount);
  } catch (error) {
    console.error('Error creating mobile money account:', error);
    return NextResponse.json({ error: 'Error creating mobile money account' }, { status: 500 });
  }
}

// READ: Get all mobile money accounts
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user ID from email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get only the user's mobile money accounts
    const mobileMoneyAccounts = await prisma.mobileMoneyAccount.findMany({
      where: { userId: user.id },
    });
    return NextResponse.json(mobileMoneyAccounts);
  } catch (error) {
    console.error('Error fetching mobile money accounts:', error);
    return NextResponse.json({ error: 'Error fetching mobile money accounts' }, { status: 500 });
  }
}