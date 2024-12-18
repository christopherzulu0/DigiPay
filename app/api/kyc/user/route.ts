import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getServerSession } from 'next-auth';
import authConfig from "@/app/api/auth/auth-config";
import { getToken } from 'next-auth/jwt';

export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in KYC GET:', token);
    
    if (!token) {
      return NextResponse.json({ error: "Not authenticated - No token" }, { status: 401 });
    }

    if (!token.email) {
      return NextResponse.json({ error: "Not authenticated - No email in token" }, { status: 401 });
    }

    // Get user ID from email
    const user = await prisma.user.findUnique({
      where: { email: token.email }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userKyc = await prisma.kYC.findFirst({
      where: {
        userId: user.id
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in KYC POST:', token);

    if (!token) {
      return NextResponse.json({ error: "Not authenticated - No token" }, { status: 401 });
    }

    if (!token.email) {
      return NextResponse.json({ error: "Not authenticated - No email in token" }, { status: 401 });
    }

    // Get user ID from email
    const user = await prisma.user.findUnique({
      where: { email: token.email }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    console.log('Request body:', body);

    // Check if KYC already exists for the user
    const existingKyc = await prisma.kYC.findFirst({
      where: {
        userId: user.id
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
          userId: user.id,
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