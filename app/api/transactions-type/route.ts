import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new transaction type
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const transactionType = await prisma.transactionType.create({
      data: {
        name: body.name,
      },
    });
    return NextResponse.json(transactionType);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating transaction type' }, { status: 500 });
  }
}

// READ: Get all transaction types
export async function GET() {
  try {
    const transactionTypes = await prisma.transactionType.findMany();
    return NextResponse.json(transactionTypes);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching transaction types' }, { status: 500 });
  }
}