import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET: Fetch all banks
export async function GET() {
  try {
    const banks = await prisma.bank.findMany({
      orderBy: {
        name: 'asc'
      }
    });
    return NextResponse.json(banks);
  } catch (error) {
    console.error('Error fetching banks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch banks' },
      { status: 500 }
    );
  }
}

// POST: Create a new bank
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, sortCode } = body;

    if (!name || !sortCode) {
      return NextResponse.json(
        { error: 'Bank name and sort code are required' },
        { status: 400 }
      );
    }

    // Check if bank with same name and sort code exists
    const existingBank = await prisma.bank.findFirst({
      where: {
        name,
        sortCode
      }
    });

    if (existingBank) {
      return NextResponse.json(
        { error: 'A bank with this name and sort code already exists' },
        { status: 400 }
      );
    }

    const bank = await prisma.bank.create({
      data: {
        name,
        sortCode,
        isActive: true
      }
    });

    return NextResponse.json(bank);
  } catch (error) {
    console.error('Error creating bank:', error);
    return NextResponse.json(
      { error: 'Failed to create bank' },
      { status: 500 }
    );
  }
}

// PUT: Update a bank
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, name, sortCode, isActive } = body;

    if (!id || !name || !sortCode) {
      return NextResponse.json(
        { error: 'Bank ID, name and sort code are required' },
        { status: 400 }
      );
    }

    // Check if another bank with same name and sort code exists
    const existingBank = await prisma.bank.findFirst({
      where: {
        name,
        sortCode,
        NOT: {
          id
        }
      }
    });

    if (existingBank) {
      return NextResponse.json(
        { error: 'Another bank with this name and sort code already exists' },
        { status: 400 }
      );
    }

    const bank = await prisma.bank.update({
      where: { id },
      data: {
        name,
        sortCode,
        isActive: isActive ?? true
      }
    });

    return NextResponse.json(bank);
  } catch (error) {
    console.error('Error updating bank:', error);
    return NextResponse.json(
      { error: 'Failed to update bank' },
      { status: 500 }
    );
  }
} 