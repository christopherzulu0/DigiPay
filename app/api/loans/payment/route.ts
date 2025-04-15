import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import {auth} from "@clerk/nextjs/server";

export async function GET(req: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId
      },
      select: {
        id: true,
        role: true,
        clerkUserId: true,
        firstName: true,
        lastName: true
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Parse query parameters
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);
    const group = url.searchParams.get('group') || 'all';
    const category = url.searchParams.get('category') || 'all';
    const status = url.searchParams.get('status') || 'all';
    const gateway = url.searchParams.get('gateway') || 'all';
    const fromDate = url.searchParams.get('fromDate');
    const toDate = url.searchParams.get('toDate');

    // Calculate skip for pagination
    const skip = (page - 1) * pageSize;

    // Build filter conditions
    const whereConditions: any = {
      userId: user.id,
      transactionType: {
        name: 'LOAN_PAYMENT'
      }
    };

    // Add date range filter if provided
    if (fromDate && toDate) {
      whereConditions.transactionDate = {
        gte: new Date(fromDate),
        lte: new Date(toDate)
      };
    }

    // Get total count for pagination
    const total = await prisma.accountTransaction.count({
      where: whereConditions
    });

    // Fetch loan payments with pagination
    const payments = await prisma.accountTransaction.findMany({
      where: whereConditions,
      include: {
        loanApplication: {
          include: {
            loan: true
          }
        },
        transactionType: true
      },
      orderBy: {
        transactionDate: 'desc'
      },
      skip,
      take: pageSize
    });

    // Format payments for response
    const formattedPayments = payments.map(payment => ({
      id: payment.referenceNumber,
      date: payment.transactionDate.toISOString(),
      amount: Math.abs(payment.amount),
      status: 'completed', // Default status since AccountTransaction doesn't have a status field
      category: 'loan',
      gateway: 'bank', // Default gateway since AccountTransaction doesn't have a paymentMethod field
      group: payment.loanApplication?.loan?.name || 'Loan',
      payer: `${user.firstName} ${user.lastName}`,
      reference: payment.referenceNumber,
      description: `Payment for ${payment.loanApplication?.loan?.name || 'loan'}`,
      payerAvatar: null
    }));

    return NextResponse.json({
      payments: formattedPayments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });

  } catch (error) {
    console.error('Error fetching loan payments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loan payments' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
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


    const { loanId, amount, paymentMethod } = await req.json()

    console.log('Received payment request:', { loanId, amount, paymentMethod })
    console.log('Request loanId type:', typeof loanId)

    // Validate input
    if (!loanId || !amount || !paymentMethod) {
      console.log('Missing required fields:', { 
        hasLoanId: !!loanId, 
        hasAmount: !!amount, 
        hasPaymentMethod: !!paymentMethod 
      })
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Convert loanId to number if it's a string
    const loanIdNumber = typeof loanId === 'string' ? parseInt(loanId, 10) : loanId
    
    if (isNaN(loanIdNumber)) {
      console.log('Invalid loanId format:', loanId)
      return NextResponse.json({ error: 'Invalid loan ID format' }, { status: 400 })
    }

    // Get loan application with current amounts
    const loanApplication = await prisma.loanApplication.findFirst({
      where: {
        id: loanIdNumber,
        userId: user?.id,
        OR: [
          { PaymentStatus: 'PENDING' },
          { PaymentStatus: 'PARTIALLY_PAID' }
        ]
      },
      include: {
        loan: true // Include loan details to get interest rate
      }
    })

    if (!loanApplication) {
      return NextResponse.json({ error: 'Loan not found or not approved' }, { status: 404 })
    }

    console.log('Loan application found:', loanApplication)

    // Get current remaining balance
    const currentRemainingBalance = loanApplication.remainingBalance

    // Check if the loan has already been fully paid
    if (currentRemainingBalance <= 0) {
      return NextResponse.json({ 
        error: 'This loan has already been fully paid',
        loanId: loanIdNumber,
        PaymentStatus: loanApplication.PaymentStatus,
        remainingBalance: currentRemainingBalance
      }, { status: 400 })
    }

    // Validate payment amount
    if (amount > currentRemainingBalance) {
      return NextResponse.json({ 
        error: 'Payment amount exceeds remaining balance',
        currentRemainingBalance,
        attemptedAmount: amount
      }, { status: 400 })
    }

    // Create transaction type if it doesn't exist
    const transactionType = await prisma.transactionType.upsert({
      where: { name: 'LOAN_PAYMENT' },
      update: {},
      create: { name: 'LOAN_PAYMENT' }
    })

    // Generate reference number
    const referenceNumber = `LP-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    // Start a transaction to ensure data consistency
    const result = await prisma.$transaction(async (prisma) => {
      // Create transaction record
      const transaction = await prisma.accountTransaction.create({
        data: {
          userId: user?.id,
          transactionTypeId: transactionType.id,
          amount: amount, // Negative amount for payment
          referenceNumber,
          loanApplicationId: loanIdNumber
        }
      })

      // Calculate new amounts
      const newAmountPaid = loanApplication.amountPaid + amount
      const newRemainingBalance = currentRemainingBalance - amount

      // Determine new status
      let newStatus = 'PARTIALLY_PAID'
      if (newRemainingBalance <= 0) {
        newStatus = 'PAID'
      } else if (newAmountPaid === 0) {
        newStatus = 'PENDING'
      }

      // Update loan application
      const updatedLoan = await prisma.loanApplication.update({
        where: { id: loanIdNumber },
        data: {
          amountPaid: newAmountPaid,
          remainingBalance: newRemainingBalance,
          lastPaymentDate: new Date(),
          PaymentStatus: newStatus
        }
      })

      return { 
        transaction, 
        updatedLoan,
        remainingBalance: newRemainingBalance,
        amountPaid: newAmountPaid,
        totalAmount: loanApplication.amount * (1 + (loanApplication.loan.percentage / 100))
      }
    })

    console.log('Payment processed:', result)

    return NextResponse.json({
      success: true,
      message: 'Payment processed successfully',
      transaction: result.transaction,
      loanApplication: result.updatedLoan,
      remainingBalance: result.remainingBalance,
      amountPaid: result.amountPaid,
      totalAmount: result.totalAmount
    })

  } catch (error) {
    console.error('Error processing loan payment:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}
