import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new dependent
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const dependent = await prisma.dependent.create({
      data: {
        userId: body.userId,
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
    return NextResponse.json(dependent);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating dependent' }, { status: 500 });
  }
}

// READ: Get all dependents
export async function GET() {
  try {
    const dependents = await prisma.dependent.findMany({
      include: { user: true },
    });
    return NextResponse.json(dependents);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching dependents' }, { status: 500 });
  }
}