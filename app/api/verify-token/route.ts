import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json({ isValid: false });
    }

    const passwordReset = await prisma.passwordReset.findFirst({
      where: {
        token,
        used: false,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    return NextResponse.json({
      isValid: !!passwordReset,
    });

  } catch (error) {
    console.error('Token verification error:', error);
    return NextResponse.json({ isValid: false });
  }
} 