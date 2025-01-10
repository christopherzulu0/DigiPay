
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';


// READ: Get a single loan application by ID
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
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
    
  
    
   
    const loanApplication = await prisma.loanApplication.findUnique({
      where: { id: user?.id},
      include: {
        user: true,
        loan: true,
      },
    });
    if (!loanApplication) {
      return NextResponse.json({ error: 'Loan application not found' }, { status: 404 });
    }
    return NextResponse.json(loanApplication);
  } catch (error) {
    return NextResponse.json({ error: 'Error fetching loan application' }, { status: 500 });
  }
}

// UPDATE: Update a loan application by ID
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const body = await request.json();
    const updatedLoanApplication = await prisma.loanApplication.update({
      where: { id: parseInt(params.id) },
      data: {
        amountRequested: body.amountRequested,
        repaymentPeriod: body.repaymentPeriod,
        incomeProof: body.incomeProof,
        creditRating: body.creditRating,
        status: body.status,
      },
    });
    return NextResponse.json(updatedLoanApplication);
  } catch (error) {
    return NextResponse.json({ error: 'Error updating loan application' }, { status: 500 });
  }
}

// DELETE: Delete a loan application by ID
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    await prisma.loanApplication.delete({
      where: { id: parseInt(params.id) },
    });
    return NextResponse.json({ message: 'Loan application deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting loan application' }, { status: 500 });
  }
}