import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth } from "@clerk/nextjs/server";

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
// Get the session using Clerk's auth function
    const session = await auth();

    // Check if the user is authenticated
    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch the user from the database using the clerkUserId
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId,
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        nrcFrontImage: true,         
        nrcBackImage :true,
        nrcPdfDocument:true

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    // Get their transactions with all related data
    const accountTransactions = await prisma.accountTransaction.findMany({
      where: { userId: user?.id},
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
