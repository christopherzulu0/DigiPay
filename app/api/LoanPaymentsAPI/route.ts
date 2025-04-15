import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

const PRIMENET_BASE_URL = 'https://api.primenetpay.com:9001';
const API_KEY = process.env.PRIMENET_API_KEY;

// Generate a unique transaction ID
function generateTransactionId() {
  return `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

// Add this function at the top with your other utility functions
function generateExternalReference(memberId: string) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${memberId}-${timestamp}-${random}`;
}

export async function POST(request: Request) {
  try {
    // Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    let user = await prisma.user.findUnique({
      where: {
        clerkUserId: session?.userId
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get request body
    const body = await request.json();
    const { phoneNumber, amount, loanId} = body;

    // Validate required fields
    if (!phoneNumber || !amount || !loanId ) {
      return NextResponse.json({ 
        error: "Missing required fields",
        details: {
          phoneNumber: !phoneNumber ? "Phone number is required" : undefined,
          amount: !amount ? "Amount is required" : undefined,
          loanId: !loanId ? "loan ID is required" : undefined,
          referenceNumber: user.memberId 
        }
      }, { status: 400 });
    }

    // Validate the amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    // Validate phone number format (basic validation for Zambia)
    const phoneRegex = /^0[7-9][0-9]{8}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return NextResponse.json({ 
        error: "Invalid phone number format",
        details: "Please enter a valid Zambian phone number (e.g., 0977123456)"
      }, { status: 400 });
    }

    // Get the loan
    const loan = await prisma.loanApplication.findUnique({
      where: { id: parseInt(loanId) }
    });

    if (!loan) {
      return NextResponse.json({ error: "loan not found" }, { status: 404 });
    }

    // Check if the loan belongs to the user
    if (loan.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!API_KEY) {
      console.error('PRIMENET_API_KEY is not configured');
      return NextResponse.json({ 
        error: 'Payment service configuration error' 
      }, { status: 500 });
    }

    // Format phone number (ensure it starts with 260)
    const formattedPhone = phoneNumber.startsWith('260') 
      ? phoneNumber 
      : `260${phoneNumber.replace(/^0+/, '')}`;

    // Generate unique transaction ID and external reference
    const transactionId = generateTransactionId();
    const externalReference = generateExternalReference(user.memberId);

    const payload = {
      payer_number: formattedPhone,
      external_reference: externalReference,
      payment_narration: 'DigiPay loan',
      currency: 'ZMW',
      amount: amount.toString(),
      account_number: formattedPhone
    };

    console.log('Making request to PrimeNet with payload:', payload);

    // Make request to PrimeNet API
    const response = await fetch(`${PRIMENET_BASE_URL}/api/v2/transaction/collect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Authorization': API_KEY,
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    console.log('PrimeNet API response:', data);

    if (!response.ok) {
      console.error('PrimeNet API error:', {
        status: response.status,
        statusText: response.statusText,
        data
      });
      
      return NextResponse.json({ 
        error: data.message || 'Failed to initiate mobile money payment',
        details: data
      }, { status: response.status });
    }

    // Check if the request was received successfully
    if (data.message?.toLowerCase().includes('request received') || 
        data.message?.toLowerCase().includes('success')) {
      // Store the transaction reference for later verification
      await prisma.transaction.create({
        data: {
          id: transactionId,
          referenceNumber: externalReference,
          phoneNumber: formattedPhone,
          amount: parsedAmount,
          status: 'PENDING',
          type: 'MOBILE_MONEY',
          rawResponse: JSON.stringify(data)
        }
      });

      console.log('Created mobile money transaction:', transactionId);

      return NextResponse.json({
        success: true,
        transactionId,
        message: 'Payment initiated successfully'
      });
    } else {
      console.error('Unexpected PrimeNet API response:', data);
      return NextResponse.json({ 
        error: 'Unexpected response from payment service',
        details: data
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Mobile money payment error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process mobile money payment',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    // Get session
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get transaction ID from query params
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get('transactionId');

    if (!transactionId) {
      return NextResponse.json({ error: "Transaction ID is required" }, { status: 400 });
    }

    if (!API_KEY) {
      console.error('PRIMENET_API_KEY is not configured');
      return NextResponse.json({ 
        error: 'Payment service configuration error' 
      }, { status: 500 });
    }

    console.log('Checking payment status for transaction:', transactionId);

    // Get the transaction from our database
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId }
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Use the stored unique reference number when checking status
    const response = await fetch(`${PRIMENET_BASE_URL}/api/v2/transaction/status/${transaction.referenceNumber}`, {
      headers: {
        'X-Authorization': API_KEY,
      }
    });

    const data = await response.json();
    console.log('PrimeNet status check response:', data);

    if (!response.ok) {
      console.error('PrimeNet status check error:', {
        status: response.status,
        statusText: response.statusText,
        data
      });
      
      return NextResponse.json({ 
        error: data.message || 'Failed to check payment status',
        details: data
      }, { status: response.status });
    }

    // Map PrimeNet status to our status based on status_code and final_status
    let status = 'PENDING';
    if (data.status_code === 200 && data.final_status === 300) {
      status = 'SUCCESS';
    } else if (data.status_code === 400 || data.final_status === 400) {
      status = 'FAILED';
    }

    console.log('Mapping payment status:', {
      status_code: data.status_code,
      final_status: data.final_status,
      mapped_status: status
    });

    // Update transaction status in database
    await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status,
        rawResponse: JSON.stringify(data)
      }
    });

    return NextResponse.json({
      success: true,
      status,
      message: status === 'SUCCESS' ? 'Payment completed successfully' : 
               status === 'FAILED' ? 'Payment failed' : 
               'Payment is being processed'
    });

  } catch (error) {
    console.error('Payment status check error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to check payment status',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
} 