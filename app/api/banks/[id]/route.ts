import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// GET: Get a single bank
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const bank = await prisma.bank.findUnique({
      where: { id: parseInt(params.id) }
    });

    if (!bank) {
      return NextResponse.json(
        { error: 'Bank not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(bank);
  } catch (error) {
    console.error('Error fetching bank:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bank' },
      { status: 500 }
    );
  }
}

// PUT: Update a single bank
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, sortCode, isActive } = body;

    if (!name || !sortCode) {
      return NextResponse.json(
        { error: 'Bank name and sort code are required' },
        { status: 400 }
      );
    }

    // Check if another bank with same name and sort code exists
    const existingBank = await prisma.bank.findFirst({
      where: {
        name,
        sortCode,
        NOT: {
          id: parseInt(params.id)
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
      where: { id: parseInt(params.id) },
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

// DELETE: Delete a bank
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if bank is being used by any bank accounts
    const bankAccounts = await prisma.bankAccount.findMany({
      where: {
        bank: {
          id: parseInt(params.id)
        }
      }
    });

    if (bankAccounts.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete bank as it is being used by bank accounts' },
        { status: 400 }
      );
    }

    await prisma.bank.delete({
      where: { id: parseInt(params.id) }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting bank:', error);
    return NextResponse.json(
      { error: 'Failed to delete bank' },
      { status: 500 }
    );
  }
} 