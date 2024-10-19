import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CREATE: Create a new user
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await prisma.user.create({
      data: {
        firstName: body.firstName,
        lastName: body.lastName,
        nrcPassportNumber: body.nrcPassportNumber,
        nrcPassportImage: body.nrcPassportImage,
        residentialAddress: body.residentialAddress,
        gender: body.gender,
        dob: body.dob ? new Date(body.dob) : undefined,
        primaryContact: body.primaryContact,
        email: body.email,
        joinedDate: new Date(),
        status: 'Active',
        role: 'User',
      },
    });
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating user' }, { status: 500 });
  }
}

// READ: Get all users
export async function GET() {
  try {
    const users = await prisma.user.findMany();
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching users' }, { status: 500 });
  }
}


