import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getToken } from 'next-auth/jwt';
import { getCurrentUser } from '@/lib/auth';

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
     const userid = getCurrentUser()
    if (isNaN(userid)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    // Get their transactions with all related data
    const accountTransactions = await prisma.accountTransaction.findMany({
      where: { userId: userid },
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