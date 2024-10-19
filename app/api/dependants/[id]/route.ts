import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// READ: Get a single dependent by ID
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const dependent = await prisma.dependent.findUnique({
      where: { id: parseInt(params.id) },
      include: { user: true },
    });
    if (!dependent) {
      return NextResponse.json({ error: 'Dependent not found' }, { status: 404 });
    }
    return NextResponse.json(dependent);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching dependent' }, { status: 500 });
  }
}

// UPDATE: Update a dependent by ID
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updatedDependent = await prisma.dependent.update({
      where: { id: parseInt(params.id) },
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        relationship: body.relationship,
        nrcPassportBirthRecordNumber: body.nrcPassportBirthRecordNumber,
        nrcPassportBirthRecordImage: body.nrcPassportBirthRecordImage,
        residentialAddress: body.residentialAddress,
        gender: body.gender,
        dob: body.dob ? new Date(body.dob) : undefined,
        primaryContact: body.primaryContact,
        email: body.email,
      },
    });
    return NextResponse.json(updatedDependent);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating dependent' }, { status: 500 });
  }
}

// DELETE: Delete a dependent by ID
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.dependent.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Dependent deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting dependent' }, { status: 500 });
  }
}