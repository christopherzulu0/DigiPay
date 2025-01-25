import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {auth} from "@clerk/nextjs/server";


// Add GET route to fetch monthly contribution
export async function GET() {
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
        nrcPassportImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const setting = await prisma.globalSetting.findUnique({
      where: { key: 'monthlyContribution' }
    });

    if (!setting) {
      return NextResponse.json({ value: "0" });
    }

    return NextResponse.json({
      value: setting.value,
      amount: parseFloat(setting.value)
    });
  } catch (error) {
    console.error('Error fetching monthly contribution:', error);
    return NextResponse.json(
      { error: 'Failed to fetch monthly contribution' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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
        nrcPassportImage: true,

      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }


    const body = await request.json();
    const { amount } = body;

    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount provided" }, { status: 400 });
    }

    // Update the monthly contribution amount in the database
    // Assuming there's a global settings table or a specific table for this
    const updatedSetting = await prisma.globalSetting.upsert({
      where: { key: 'monthlyContribution' },
      update: { 
        value: amount.toString()
      },
      create: {
        key: 'monthlyContribution',
        value: amount.toString()
      }
    });

    return NextResponse.json({
      message: "Monthly contribution updated successfully",
      amount: parseFloat(updatedSetting.value)
    });
  } catch (error) {
    console.error('Error updating monthly contribution:', error);
    return NextResponse.json(
      { error: 'Failed to update monthly contribution' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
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
      },
    });

    // Check if the user exists
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has ADMIN role
    if (user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Delete the monthly contribution setting
    await prisma.globalSetting.delete({
      where: { key: 'monthlyContribution' }
    });

    return NextResponse.json({ message: 'Monthly contribution deleted successfully' });
  } catch (error) {
    console.error('Error deleting monthly contribution:', error);
    return NextResponse.json(
      { error: 'Failed to delete monthly contribution' },
      { status: 500 }
    );
  }
}

