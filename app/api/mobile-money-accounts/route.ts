import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {auth} from "@clerk/nextjs/server";



// CREATE: Create a new mobile money account
export async function POST(request: Request) {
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


    const body = await request.json();
    const mobileMoneyAccount = await prisma.mobileMoneyAccount.create({
      data: {
        userId: user?.id,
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
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,

      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get only the user's mobile money accounts
    const mobileMoneyAccounts = await prisma.mobileMoneyAccount.findMany({
      where: { id: user?.id },
    });
    return NextResponse.json(mobileMoneyAccounts);
  } catch (error) {
    console.error('Error fetching mobile money accounts:', error);
    return NextResponse.json({ error: 'Error fetching mobile money accounts' }, { status: 500 });
  }
}