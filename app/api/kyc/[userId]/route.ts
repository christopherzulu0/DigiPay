import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth} from '@clerk/nextjs/server'


export async function GET(request: Request, props: { params: Promise<{ userId: string }> }) {
  const params = await props.params;
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
        clerkUserId:true,

      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const kyc = await prisma.kYC.findUnique({
      where: {
        userId: user?.clerkUserId
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!kyc) {
      return NextResponse.json(null);
    }

    return NextResponse.json(kyc);
  } catch (error) {
    console.error('Error fetching KYC:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC' }, { status: 500 });
  }
} 