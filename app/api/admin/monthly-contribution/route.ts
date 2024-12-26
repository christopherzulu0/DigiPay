import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// Add GET route to fetch monthly contribution
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (!token?.id || token.role !== 'ADMIN') {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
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

