import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new loan disbursement
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loanDisbursement = await prisma.loanDisbursement.create({
      data: {
        loanApplicationId: body.loanApplicationId,
        amountDisbursed: body.amountDisbursed,
        disbursementDate: new Date(),
        approvedById: body.approvedById,
        otpSent: body.otpSent,
        status: 'Pending',
      },
    });
    return NextResponse.json(loanDisbursement);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan disbursement' }, { status: 500 });
  }
}

// READ: Get all loan disbursements
export async function GET() {
  try {
    const loanDisbursements = await prisma.loanDisbursement.findMany({
      include: {
        loanApplication: {
          include: {
            user: true,
            loan: true,
          },
        },
        approvedBy: true,
      },
    });
    return NextResponse.json(loanDisbursements);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan disbursements' }, { status: 500 });
  }
}