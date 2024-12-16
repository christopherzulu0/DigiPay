import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

// Get all KYCs
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Fetch all KYCs with user details
    const kycs = await prisma.kYC.findMany({
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(kycs);
  } catch (error) {
    console.error('Error fetching KYCs:', error);
    return NextResponse.json({ error: 'Failed to fetch KYCs' }, { status: 500 });
  }
}

// Create new KYC
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    
    const kyc = await prisma.kYC.create({
      data: {
        userId: parseInt(session.user.id),
        status: 'PENDING',
        idType: body.idType,
        idNumber: body.idNumber,
        idImage: body.idImage,
        employmentStatus: body.employmentStatus,
        employerName: body.employerName || null,
        employmentDuration: body.employmentDuration || null,
        annualIncome: parseFloat(body.annualIncome),
        payslips: body.payslips,
        bankStatements: body.bankStatements,
        additionalIncomeSources: body.additionalIncomeSources || null,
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

    return NextResponse.json(kyc);
  } catch (error) {
    console.error('Error creating KYC:', error);
    return NextResponse.json({ error: 'Failed to create KYC' }, { status: 500 });
  }
}

// Update KYC status
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { id, status, notes } = body;

    const kyc = await prisma.kYC.update({
      where: { id: parseInt(id) },
      data: {
        status,
        ...(status === 'APPROVED' ? { verifiedDate: new Date() } : {}),
        ...(status === 'REJECTED' ? { rejectedDate: new Date() } : {})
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

    return NextResponse.json(kyc);
  } catch (error) {
    console.error('Error updating KYC:', error);
    return NextResponse.json({ error: 'Failed to update KYC' }, { status: 500 });
  }
}