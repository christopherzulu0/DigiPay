import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new loan management record
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loanManagement = await prisma.loanManagement.create({
      data: {
        userId: body.userId,
        amountApproved: body.amountApproved,
        interestRate: body.interestRate,
        tenure: body.tenure,
        status: body.status,
      },
    });
    return NextResponse.json(loanManagement);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan management record' }, { status: 500 });
  }
}

// READ: Get all loan management records
export async function GET() {
  try {
    const loanManagementRecords = await prisma.loanManagement.findMany({
      include: { user: true },
    });
    return NextResponse.json(loanManagementRecords);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan management records' }, { status: 500 });
  }
}