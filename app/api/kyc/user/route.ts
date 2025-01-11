import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth} from "@clerk/nextjs/server";


export async function GET(request: Request) {
  try {
    //Get session
    const session = await auth();

    if (!session || session?.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }


    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userKyc = await prisma.kYC.findFirst({
      where: {
        userId: user?.id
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

    return NextResponse.json(userKyc || null);
  } catch (error) {
    console.error('Error fetching user KYC:', error);
    return NextResponse.json({ error: 'Failed to fetch KYC' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    //Get session
    const session = await auth();

    if (!session || session?.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }



    const body = await request.json();
    console.log('Request body:', body);

    // Check if KYC already exists for the user
    const existingKyc = await prisma.kYC.findFirst({
      where: {
        userId: user?.id
      }
    });

    let kyc;
    if (existingKyc) {
      // Update existing KYC
      kyc = await prisma.kYC.update({
        where: {
          id: existingKyc.id
        },
        data: {
          idNumber: body.idNumber,
          idImage: body.idImage,
          payslips: body.payslips,
          bankStatements: body.bankStatements,
          status: body.status || 'PENDING',
          updatedAt: new Date()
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
    } else {
      // Create new KYC
      kyc = await prisma.kYC.create({
        data: {
          userId: user?.id,
          idNumber: body.idNumber,
          idImage: body.idImage,
          payslips: body.payslips,
          bankStatements: body.bankStatements,
          status: 'PENDING',
          createdAt: new Date(),
          updatedAt: new Date()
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
    }

    return NextResponse.json(kyc);
  } catch (error) {
    console.error('Error updating KYC:', error);
    return NextResponse.json({ error: 'Failed to update KYC' }, { status: 500 });
  }
}