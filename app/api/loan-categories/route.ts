import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new loan category
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loanCategory = await prisma.loanCategory.create({
      data: {
        name: body.name,
      },
    });
    return NextResponse.json(loanCategory);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan category' }, { status: 500 });
  }
}

// READ: Get all loan categories
export async function GET() {
  try {
    const loanCategories = await prisma.loanCategory.findMany();
    return NextResponse.json(loanCategories);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan categories' }, { status: 500 });
  }
}