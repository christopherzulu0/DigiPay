import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single KYC record by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const kyc = await prisma.kYC.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!kyc) {
      return NextResponse.json({ error: 'KYC record not found' }, { status: 404 });
    }
    return NextResponse.json(kyc);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching KYC record' }, { status: 500 });
  }
}

// UPDATE: Update a KYC record by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedKyc = await prisma.kYC.update({
      where: { id: parseInt(params.id) },
      data: {
        status: body.status,
        verifiedDate: body.verifiedDate ? new Date(body.verifiedDate) : undefined,
        rejectedDate: body.rejectedDate ? new Date(body.rejectedDate) : undefined,
      },
    });
    return NextResponse.json(updatedKyc);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating KYC record' }, { status: 500 });
  }
}

// DELETE: Delete a KYC record by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.kYC.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'KYC record deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting KYC record' }, { status: 500 });
  }
}