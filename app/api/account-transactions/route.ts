import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getToken } from 'next-auth/jwt';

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
    console.error('Error creating account transaction:', error);
    return NextResponse.json({ error: 'Error creating account transaction' }, { status: 500 });
  }
}

// READ: Get account transactions for the current user
export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in account-transactions GET:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userId = typeof token.id === 'string' ? parseInt(token.id) : token.id;
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Get their transactions with all related data
    const accountTransactions = await prisma.accountTransaction.findMany({
      where: { userId: userId },
      include: { 
        transactionType: true,
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        },
        contribution: {
          include: {
            goal: true,
            approvedBy: {
              select: {
                contributionGoals: true,
                lastName: true
              }
            }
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