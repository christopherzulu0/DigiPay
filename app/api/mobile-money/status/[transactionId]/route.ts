import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

const PRIMENET_BASE_URL = 'https://api.primenetpay.com:9001';
const API_KEY = process.env.PRIMENET_API_KEY;

// Generate a unique transaction ID
function generateTransactionId() {
  return `TXN${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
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
    const { phoneNumber, amount, contributionId, referenceNumber } = body;

    // Validate required fields
    if (!phoneNumber || !amount || !contributionId || !referenceNumber) {
      return NextResponse.json({ 
        error: "Missing required fields",
        details: {
          phoneNumber: !phoneNumber ? "Phone number is required" : undefined,
          amount: !amount ? "Amount is required" : undefined,
          contributionId: !contributionId ? "Contribution ID is required" : undefined,
          referenceNumber: !referenceNumber ? "Reference number is required" : undefined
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

    // Get the contribution
    const contribution = await prisma.contribution.findUnique({
      where: { id: parseInt(contributionId) }
    });

    if (!contribution) {
      return NextResponse.json({ error: "Contribution not found" }, { status: 404 });
    }

    // Check if the contribution belongs to the user
    if (contribution.userId !== user.id) {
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

    // Generate our own transaction ID
    const transactionId = generateTransactionId();

    const payload = {
      payer_number: formattedPhone,
      external_reference: referenceNumber,
      payment_narration: 'DigiPay Contribution',
      currency: 'ZMW',
      amount: amount.toString(),
      account_number: formattedPhone // Replace with your actual account number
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
          referenceNumber,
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

interface RouteParams {
  params: {
    transactionId: string
  }
}

// Map PrimeNet status to our status
function mapPrimeNetStatus(data: any): string {
  // If status_code is 200 and final_status is 300, it's successful
  if (data.status_code === 200 && data.final_status === 300) {
    return "SUCCESS"
  }
  // If status_code is 400 or final_status is 400, it failed
  if (data.status_code === 400 || data.final_status === 400) {
    return "FAILED"
  }
  // Otherwise, it's still pending
  return "PENDING"
}

export async function GET(
  request: Request,
  context: RouteParams
) {
  try {
    // Get the transaction ID from the URL
    const url = new URL(request.url)
    const transactionId = url.pathname.split('/').pop()

    if (!transactionId) {
      return NextResponse.json(
        { error: "Transaction ID is required" },
        { status: 400 }
      )
    }

    console.log('Checking status for transaction:', transactionId)

    // Find the transaction in the database
    const transaction = await prisma.transaction.findUnique({
      where: {
        id: transactionId
      }
    })

    if (!transaction) {
      console.log('Transaction not found:', transactionId)
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      )
    }

    console.log('Found transaction:', transaction)

    // If the transaction is already marked as successful, return success
    if (transaction.status === "SUCCESS") {
      return NextResponse.json({
        status: "SUCCESS",
        transaction
      })
    }

    // If the transaction is marked as failed, return failed
    if (transaction.status === "FAILED") {
      return NextResponse.json({
        status: "FAILED",
        transaction
      })
    }

    // If the transaction is still pending, check with PrimeNet
    try {
      if (!API_KEY) {
        throw new Error('Payment service configuration error')
      }

      // Get the contribution's reference number from the transaction's rawResponse
      const rawResponse = transaction.rawResponse ? JSON.parse(transaction.rawResponse) : null;
      
      // Try to get the reference number from different possible fields
      const externalReference = rawResponse?.order_id || // PrimeNet's order_id
                              rawResponse?.external_reference || // Our stored external reference
                              null;

      if (!externalReference) {
        console.error('No reference number found in transaction:', {
          transactionId,
          rawResponse
        });
        return NextResponse.json({
          status: "PENDING",
          transaction
        });
      }

      console.log('Checking PrimeNet status for transaction:', {
        transactionId,
        referenceNumber: externalReference,
        mobileMoneyReferenceNumber: transaction.referenceNumber
      });

      const response = await fetch(`${PRIMENET_BASE_URL}/api/v2/transaction/status/${externalReference}`, {
        method: 'GET',
        headers: {
          'X-Authorization': API_KEY,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        console.error('PrimeNet API error:', {
          status: response.status,
          statusText: response.statusText,
          referenceNumber: externalReference
        });
        // Instead of throwing an error, return PENDING status
        return NextResponse.json({
          status: "PENDING",
          transaction
        })
      }

      const data = await response.json()
      console.log('PrimeNet API response:', data)

      // Map PrimeNet status to our status
      const status = mapPrimeNetStatus(data)
      console.log('Mapped status:', status)

      // Update transaction status in database
      const updatedTransaction = await prisma.transaction.update({
        where: {
          id: transactionId
        },
        data: {
          status,
          rawResponse: JSON.stringify(data)
        }
      })

      // If the payment is successful, update the contribution status
      if (status === "SUCCESS") {
        // Find the contribution linked to this transaction
        const contribution = await prisma.contribution.findFirst({
          where: {
            transactionId: transactionId
          }
        });

        if (contribution) {
          // Update the contribution status to Approved
          await prisma.contribution.update({
            where: {
              id: contribution.id
            },
            data: {
              status: "Approved",
              approvedAt: new Date()
            }
          });

          console.log('Updated contribution status:', {
            contributionId: contribution.id,
            newStatus: "Approved"
          });
        }
      }

      console.log('Updated transaction:', updatedTransaction)

      return NextResponse.json({
        status,
        transaction: {
          ...transaction,
          status,
          rawResponse: data
        }
      })
    } catch (error) {
      console.error('Error checking PrimeNet status:', error)
      // Return PENDING status instead of throwing error
      return NextResponse.json({
        status: "PENDING",
        transaction
      })
    }
  } catch (error) {
    console.error('Error checking transaction status:', error)
    return NextResponse.json(
      { error: "Failed to check transaction status" },
      { status: 500 }
    )
  }
} 