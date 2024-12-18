import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { getToken } from 'next-auth/jwt';

// Get all KYCs
export async function GET(request: Request) {
  try {
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in KYC GET:', token);

    if (!token?.id) {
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in KYC POST:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    console.log('Request body:', body);
    
    const userId = parseInt(token.id);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const kyc = await prisma.kYC.create({
      data: {
        userId: userId,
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
    const token = await getToken({ 
      req: request as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    console.log('Token in KYC PUT:', token);

    if (!token?.id) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    console.log('Request body:', body);
    
    const { id, status, notes } = body;

    const kycId = parseInt(id);
    if (isNaN(kycId)) {
      return NextResponse.json({ error: "Invalid KYC ID" }, { status: 400 });
    }

    const kyc = await prisma.kYC.update({
      where: { id: kycId },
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