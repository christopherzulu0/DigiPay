import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const userKyc = await prisma.kYC.findUnique({
      where: {
        userId: parseInt(session.user.id)
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
            nrcPassportNumber: true,
            residentialAddress: true,
            primaryContact: true
          }
        }
      }
    });

    if (!userKyc) {
      return NextResponse.json(null);
    }

    return NextResponse.json(userKyc);
  } catch (error) {
    console.error('Error fetching user KYC:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC' }, { status: 500 });
  }
} 