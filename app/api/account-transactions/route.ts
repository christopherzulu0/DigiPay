import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from "@clerk/nextjs/server";
import {getCurrentUser} from "@/lib/auth";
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
    const session = await auth();


    if (!session || !session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }


    // Get user ID from email
    let user = await prisma.user.findUnique({
      where: { clerkUserId: session?.userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get their transactions with all related data
    const accountTransactions = await prisma.accountTransaction.findMany({
      where: { userId: user.id},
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