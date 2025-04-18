import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { auth, currentUser } from '@clerk/nextjs/server';
import { Knock } from "@knocklabs/node";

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
    const clerkUser = await currentUser();

    if (!session || session.userId === null || !clerkUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user = await prisma.user.findUnique({
      where:{
        clerkUserId: session?.userId
      },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          include: {
            cooperative: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();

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

    // Find cooperative admins to notify about the new KYC submission
    const cooperativeAdmins = await prisma.user.findMany({
      where: {
        memberships: {
          some: {
            cooperativeId: user.cooperatives[0].cooperativeId,
            role: "GROUP_ADMIN",
            status: "APPROVED"
          }
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true
      }
    });

    // Send notification about new KYC submission
    const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
    if (knockApiKey) {
      try {
        const knock = new Knock(knockApiKey);
        await knock.workflows.trigger('kyc', {
          data: {
            action: 'submitted',
            memberName: `${user.firstName} ${user.lastName}`,
            cooperativeName: user.cooperatives[0].cooperative.name,
            submissionDate: new Date().toISOString().split('T')[0],
            employmentStatus: body.employmentStatus,
            annualIncome: parseFloat(body.annualIncome)
          },
          recipients: [
            // User who submitted
            {
              id: `kyc_${user.id.toString()}`,
              name: `${user.firstName} ${user.lastName}`.trim(),
              email: user.email
            },
            // Cooperative admins
            ...cooperativeAdmins.map(admin => ({
              id: admin.id.toString(),
              name: `${admin.firstName} ${admin.lastName}`.trim(),
              email: admin.email
            }))
          ].filter(recipient => recipient.email)
        });
      } catch (error) {
        console.error('Error sending notification:', error);
        // Continue execution - don't fail if notification fails
      }
    }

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
    const clerkUser = await currentUser();

    if (!session || session.userId === null || !clerkUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let adminUser = await prisma.user.findUnique({
      where:{
        clerkUserId: session.userId
      },
      select:{
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      }
    });

    if (!adminUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user has appropriate role
    // if (adminUser.role !== 'ADMIN' && adminUser.role !== 'CONTRIBUTION_ADMIN') {
    //   return NextResponse.json({ error: "Not authorized. Requires ADMIN or CONTRIBUTION_ADMIN role." }, { status: 403 });
    // }

    const body = await request.json();
    const { id, status } = body;

    const kycId = parseInt(id);
    if (isNaN(kycId)) {
      return NextResponse.json({ error: "Invalid KYC ID" }, { status: 400 });
    }

    // Get the KYC record to check ownership
    const existingKyc = await prisma.kYC.findUnique({
      where: { id: kycId },
      include: { 
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            cooperatives: {
              include: {
                cooperative: true
              }
            }
          }
        }
      }
    });

    if (!existingKyc) {
      return NextResponse.json({ error: "KYC record not found" }, { status: 404 });
    }

    // Check if user is trying to approve their own KYC
    if (existingKyc.userId === adminUser.id) {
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
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
            cooperatives: {
              include: {
                cooperative: true
              }
            }
          }
        }
      }
    });

    // Send notification about KYC status update
    const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
    if (knockApiKey) {
      try {
        const knock = new Knock(knockApiKey);
        await knock.workflows.trigger('kyc-status-update', {
          data: {
            action: status.toLowerCase(),
            memberName: `${kyc.user.firstName} ${kyc.user.lastName}`,
            cooperativeName: kyc.user.cooperatives[0].cooperative.name,
            updateDate: new Date().toISOString().split('T')[0],
            adminName: `${adminUser.firstName} ${adminUser.lastName}`,
            status: status
          },
          recipients: [
            // Admin who performed the action
            {
              id: adminUser.id.toString(),
              name: `${adminUser.firstName} ${adminUser.lastName}`.trim(),
              email: adminUser.email
            },
            // User whose KYC status was updated
            {
              id: `kyc_${kyc.user.id.toString()}`,
              name: `${kyc.user.firstName} ${kyc.user.lastName}`.trim(),
              email: kyc.user.email
            }
          ].filter(recipient => recipient.email)
        });
      } catch (error) {
        console.error('Error sending notification:', error);
        // Continue execution - don't fail if notification fails
      }
    }

    return NextResponse.json(kyc);
  } catch (error) {
    console.error('Error updating KYC:', error);
    return NextResponse.json({ error: 'Failed to update KYC' }, { status: 500 });
  }
}