import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth} from '@clerk/nextjs/server'

// Get all KYCs
export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user with their cooperative membership
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session.userId
      },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.cooperatives || user.cooperatives.length === 0) {
      return NextResponse.json({ error: "User is not a member of any cooperative" }, { status: 403 });
    }

    const cooperativeId = user.cooperatives[0].cooperativeId;

    // Fetch all KYCs for users in the same cooperative
    const kycs = await prisma.kYC.findMany({
      where: {
        user: {
          cooperatives: {
            some: {
              cooperativeId: cooperativeId,
              status: "APPROVED"
            }
          }
        }
      },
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
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      select:{
        id: true,
        role: true,
        clerkUserId: true,
        nrcPassportNumber: true,
        nrcFrontImage: true
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json()

    const nrcPassportNumber = user?.nrcPassportNumber;
    const nrcFrontImage = user?.nrcFrontImage;
     
    const kyc = await prisma.kYC.create({
      data: {
        userId: user?.id,
        status: 'PENDING',
        idType: body.idType,
        idNumber: nrcPassportNumber,
        idImage: nrcFrontImage || '',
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
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      },
      select:{
        id:true,
        role:true,
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user has appropriate role
    if (user.role !== 'ADMIN' && user.role !== 'CONTRIBUTION_ADMIN') {
      return NextResponse.json({ error: "Not authorized. Requires ADMIN or CONTRIBUTION_ADMIN role." }, { status: 403 });
    }

    const body = await request.json();
    const { id, status } = body;

    const kycId = parseInt(id);
    if (isNaN(kycId)) {
      return NextResponse.json({ error: "Invalid KYC ID" }, { status: 400 });
    }

    // Get the KYC record to check ownership
    const existingKyc = await prisma.kYC.findUnique({
      where: { id: kycId },
      include: { user: true }
    });

    if (!existingKyc) {
      return NextResponse.json({ error: "KYC record not found" }, { status: 404 });
    }

    // Check if user is trying to approve their own KYC
    if (existingKyc.userId === user.id) {
      return NextResponse.json({ error: "You cannot approve/reject your own KYC verification" }, { status: 403 });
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
            email: true,
            memberId: true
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