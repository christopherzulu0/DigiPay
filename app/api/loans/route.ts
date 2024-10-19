import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new loan
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loan = await prisma.loan.create({
      data: {
        categoryId: body.categoryId,
        name: body.name,
        amount: body.amount,
        duration: body.duration,
        percentage: body.percentage,
        description: body.description,
      },
    });
    return NextResponse.json(loan);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan' }, { status: 500 });
  }
}

// READ: Get all loans
export async function GET() {
  try {
    const loans = await prisma.loan.findMany({
      include: { category: true },
    });
    return NextResponse.json(loans);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loans' }, { status: 500 });
  }
}