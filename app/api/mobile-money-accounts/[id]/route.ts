import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single mobile money account by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const mobileMoneyAccount = await prisma.mobileMoneyAccount.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!mobileMoneyAccount) {
      return NextResponse.json({ error: 'Mobile money account not found' }, { status: 404 });
    }
    return NextResponse.json(mobileMoneyAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching mobile money account' }, { status: 500 });
  }
}

// UPDATE: Update a mobile money account by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedMobileMoneyAccount = await prisma.mobileMoneyAccount.update({
      where: { id: parseInt(params.id) },
      data: {
        network: body.network,
        accountNumber: body.accountNumber,
      },
    });
    return NextResponse.json(updatedMobileMoneyAccount);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating mobile money account' }, { status: 500 });
  }
}

// DELETE: Delete a mobile money account by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.mobileMoneyAccount.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Mobile money account deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting mobile money account' }, { status: 500 });
  }
}