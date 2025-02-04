import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

const PRIMENET_BASE_URL = 'https://api.primenetpay.com:9001';
const API_KEY = process.env.PRIMENET_API_KEY;

interface TransactionRecord {
  id: string;
  referenceNumber: string;
  phoneNumber: string | null;
  amount: number;
  status: string;
  type: string;
  rawResponse: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Generate a unique transaction ID
function generateTransactionId() {
  return `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { phoneNumber, amount, referenceNumber, paymentMethod } = body;

    // Validate required fields
    if (!phoneNumber || !amount || !referenceNumber || !paymentMethod) {
      return NextResponse.json({ 
        error: 'Missing required fields: phoneNumber, amount, referenceNumber, paymentMethod' 
      }, { status: 400 });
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

    // Generate our own transaction ID
    const transactionId = generateTransactionId();

    const payload = {
      payer_number: formattedPhone,
      external_reference: referenceNumber,
      payment_narration: 'DigiPay Contribution',
      currency: 'ZMW',
      amount: amount.toString(),
      account_number: 'TEST101' // Replace with your actual account number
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
      const [transaction] = await prisma.$queryRaw<TransactionRecord[]>`
        INSERT INTO "Transaction" (
          id,
          "referenceNumber",
          "phoneNumber",
          amount,
          status,
          type,
          "rawResponse",
          "createdAt",
          "updatedAt"
        ) VALUES (
          ${transactionId},
          ${referenceNumber},
          ${formattedPhone},
          ${parseFloat(amount)},
          'PENDING',
          'MOBILE_MONEY',
          ${JSON.stringify(data)},
          NOW(),
          NOW()
        )
        RETURNING *
      `;

      console.log('Created mobile money transaction:', transaction);

      return NextResponse.json({
        success: true,
        transactionId,
        message: 'Payment initiated successfully',
        transaction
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
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get('transactionId');

    if (!transactionId) {
      return NextResponse.json({ error: 'Transaction ID is required' }, { status: 400 });
    }

    if (!API_KEY) {
      console.error('PRIMENET_API_KEY is not configured');
      return NextResponse.json({ 
        error: 'Payment service configuration error' 
      }, { status: 500 });
    }

    console.log('Checking payment status for transaction:', transactionId);

    // Get the transaction from our database
    const [transaction] = await prisma.$queryRaw<TransactionRecord[]>`
      SELECT * FROM "Transaction"
      WHERE id = ${transactionId}
    `;

    if (!transaction) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    // Check payment status from PrimeNet using the reference number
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
    const [updatedTransaction] = await prisma.$queryRaw<TransactionRecord[]>`
      UPDATE "Transaction"
      SET 
        status = ${status},
        "rawResponse" = ${JSON.stringify(data)},
        "updatedAt" = NOW()
      WHERE id = ${transactionId}
      RETURNING *
    `;

    console.log('Updated transaction status:', updatedTransaction);

    return NextResponse.json({
      success: true,
      status,
      transaction: updatedTransaction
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