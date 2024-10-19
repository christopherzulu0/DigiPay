import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new KYC record
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const kyc = await prisma.kYC.create({
      data: {
        userId: body.userId,
        status: body.status,
        verifiedDate: body.verifiedDate ? new Date(body.verifiedDate) : undefined,
        rejectedDate: body.rejectedDate ? new Date(body.rejectedDate) : undefined,
      },
    });
    return NextResponse.json(kyc);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating KYC record' }, { status: 500 });
  }
}

// READ: Get all KYC records
export async function GET() {
  try {
    const kycRecords = await prisma.kYC.findMany({
      include: { user: true },
    });
    return NextResponse.json(kycRecords);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching KYC records' }, { status: 500 });
  }
}