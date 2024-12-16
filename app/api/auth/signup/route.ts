import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const hashedPassword = await bcrypt.hash(body.password, 12);

    const nrcPassportImageBuffer = Buffer.alloc(0); // Your actual buffer data here
    const nrcPassportImageBase64 = nrcPassportImageBuffer.toString('base64');

    const user = await prisma.user.create({
      data: {
        memberId: `MEM${Date.now()}`,
        firstName: body.firstName,
        lastName: body.lastName,
        nrcPassportNumber: body.nrcPassportNumber,
        nrcPassportImage: "",
        residentialAddress: body.residentialAddress,
        gender: body.gender,
        dob: new Date(body.dob),
        primaryContact: body.primaryContact,
        email: body.email,
        joinedDate: new Date(),
        status: 'PENDING',
        role: 'MEMBER',
        password: hashedPassword,
      },
    });

    const { password, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email or NRC/Passport number already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Error creating user' },
      { status: 500 }
    );
  }
} 