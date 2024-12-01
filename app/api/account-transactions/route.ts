import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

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

// READ: Get account transactions for the current user
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First get the user ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Then get their transactions
    const accountTransactions = await prisma.accountTransaction.findMany({
      where: { userId: user.id },
      include: { 
        transactionType: true,
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: { transactionDate: 'desc' }
    });

    return NextResponse.json(accountTransactions);
  } catch (error) {
    console.error('Error fetching account transactions:', error);
    return NextResponse.json({ error: 'Error fetching account transactions' }, { status: 500 });
  }
}