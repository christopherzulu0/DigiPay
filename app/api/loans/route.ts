import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import {auth, currentUser} from '@clerk/nextjs/server';
import { Knock } from "@knocklabs/node";

// READ: Get all loans or user-specific loans
export async function GET() {
  try {
    const session = await auth();

    if (!session || session.sessionId === null) {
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
        firstName:true
      }
    })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const loanApplications = await prisma.loanApplication.findMany({
     // where:{
     //   status:'Approved',
     // },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            clerkUserId:true,
            kyc: {
              select: {
                id: true,
                idImage: true,
                idNumber: true,
                payslips: true,
                bankStatements: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        },
        loan: {
          select: {
            name: true,
            amount: true,
            duration: true,
            percentage: true
          }
        },
        creditRating: {
          select: {
            ratingLevel: true
          }
        },
        approvedBy: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        applicationDate: 'desc'
      }
    });

    return NextResponse.json(loanApplications);
  } catch (error) {
    console.error('Error fetching loan applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loan applications' },
      { status: 500 }
    );
  }
}

// CREATE: Create a new loan application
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
    console.log('Request body:', body); // Log the request body

    // Validate required fields
    if (!body.loanId || body.amount === undefined || !body.duration || !body.purpose) {
      console.log('Missing required fields:', {
        loanId: !!body.loanId,
        amount: body.amount !== undefined,
        duration: !!body.duration,
        purpose: !!body.purpose
      });
      return NextResponse.json({ 
        error: 'Missing required fields',
        details: {
          loanId: body.loanId ? undefined : 'Loan ID is required',
          amount: body.amount !== undefined ? undefined : 'Amount is required',
          duration: body.duration ? undefined : 'Duration is required',
          purpose: body.purpose ? undefined : 'Purpose is required'
        },
        received: body
      }, { status: 400 });
    }

    // Validate data types
    if (
      typeof body.amount !== 'number' ||
      typeof body.duration !== 'number' ||
      typeof body.purpose !== 'string'
    ) {
      console.log('Invalid data types:', {
        amount: typeof body.amount,
        duration: typeof body.duration,
        purpose: typeof body.purpose
      });
      return NextResponse.json({ 
        error: 'Invalid data types',
        expected: {
          amount: 'number',
          duration: 'number',
          purpose: 'string'
        },
        received: {
          amount: typeof body.amount,
          duration: typeof body.duration,
          purpose: typeof body.purpose
        }
      }, { status: 400 });
    }

    // Fetch the loan details
    const loan = await prisma.loan.findUnique({
      where: { id: body.loanId }
    });
    console.log('Loan details:', loan);

    if (!loan) {
      return NextResponse.json({ error: 'Loan not found' }, { status: 404 });
    }

    // Calculate the total amount including interest
    const totalAmount = body.amount * (1 + (body.interestRate / 100) * (body.duration / 365));
    console.log('Calculated total amount:', totalAmount);

    const loanApplication = await prisma.loanApplication.create({
      data: {
        userId: user.id,
        loanId: body.loanId,
        loanType: loan.name,
        amount: body.amount,
        duration: body.duration,
        remainingBalance: totalAmount,
        purpose: body.purpose,
        status: 'PENDING',
        PaymentStatus:'PENDING',
        applicationDate: new Date(),
        amountPaid: 0,
        cooperativeId: user.cooperatives[0]?.cooperativeId || 1,
        notes: `Interest Rate: ${body.interestRate}%`
      },
      include: {
        loan: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            kyc: {
              select: {
                id: true,
                idImage: true,
                idNumber: true,
                payslips: true,
                bankStatements: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        }
      }
    });

    // Find cooperative admins to notify about the new loan application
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
        email: true,
        primaryContact: true
      }
    });

 
    // Send notification using Knock
    const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
    if (knockApiKey) {
      try {
        const knock = new Knock(knockApiKey);
        
        // Get the first admin's contact details if available
        const adminEmail = cooperativeAdmins.length > 0 ? cooperativeAdmins[0].email : null;
        const adminContact = cooperativeAdmins.length > 0 ? cooperativeAdmins[0].primaryContact : null;
        
        await knock.workflows.trigger('loan-application', {
          data: {
            action: 'submitted',
            memberName: `${user.firstName} ${user.lastName}`,
            cooperativeName: user.cooperatives[0]?.cooperative?.name || "Your Cooperative",
            applicationDate: new Date().toISOString().split('T')[0],
            loanType: loan.name,
            amount: body.amount,
            duration: body.duration,
            purpose: body.purpose,
            adminEmail: adminEmail,
            adminContact: adminContact
          },
          recipients: [
            // User who submitted
            {
              id: `loan_${user.id.toString()}`,
              name: `${user.firstName} ${user.lastName}`.trim(),
              email: user.email
            },
            // Cooperative admins
            ...(cooperativeAdmins.length > 0 ? cooperativeAdmins.map(admin => ({
              id: admin.id.toString(),
              name: `${admin.firstName} ${admin.lastName}`.trim(),
              email: admin.email
            })) : [])
          ].filter(recipient => recipient.email)
        });
      } catch (error) {
        console.error('Error sending notification:', error);
        // Continue execution - don't fail if notification fails
      }
    }

    return NextResponse.json({
      success: true,
      data: loanApplication
    });
  } catch (error) {
    console.error('Error creating loan application:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create loan application',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}