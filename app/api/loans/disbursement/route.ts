import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

const PRIMENET_BASE_URL = 'https://api.primenetpay.com:9001';
const API_KEY = process.env.PRIMENET_API_KEY;
const FETCH_TIMEOUT = 15000; // 15 seconds timeout

// Generate a unique disbursement ID
function generateDisbursementId() {
  return `DISB${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

// Custom fetch with timeout
async function fetchWithTimeout(url: string, options: RequestInit & { timeout?: number }) {
  const { timeout = FETCH_TIMEOUT } = options;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { loanApplicationId, recipientNumber } = body;

    if (!loanApplicationId || !recipientNumber) {
      return NextResponse.json({ 
        error: 'Missing required fields: loanApplicationId, recipientNumber' 
      }, { status: 400 });
    }

    // Get the loan application details
    const loanApplication = await prisma.loanApplication.findUnique({
      where: { id: parseInt(loanApplicationId) },
      include: {
        loan: true,
        user: true
      }
    });

    if (!loanApplication) {
      return NextResponse.json({ error: 'Loan application not found' }, { status: 404 });
    }

    if (loanApplication.status !== 'APPROVED') {
      return NextResponse.json({ error: 'Loan must be approved before disbursement' }, { status: 400 });
    }

    // Format phone number (ensure it starts with 260)
    const formattedPhone = recipientNumber.startsWith('260') 
      ? recipientNumber 
      : `260${recipientNumber.replace(/^0+/, '')}`;

    // Generate disbursement reference
    const disbursementId = generateDisbursementId();

    const amount = loanApplication.amountApproved || loanApplication.amount;

    // Prepare disbursement payload for PrimeNet
    const payload = {
      recipient_number: formattedPhone,
      external_reference: disbursementId,
      payment_narration: `DigiPay Loan Disbursement - ${loanApplication.loan.name}`,
      currency: 'ZMW',
      amount: amount.toString()
    };

    console.log('Making disbursement request to PrimeNet with payload:', payload);

    try {
      // Make request to PrimeNet API with timeout
      const response = await fetchWithTimeout(`${PRIMENET_BASE_URL}/api/v2/transaction/disburse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Authorization': API_KEY || '',
        },
        body: JSON.stringify(payload),
        timeout: FETCH_TIMEOUT
      });

      let data;
      const text = await response.text(); // Get response as text first
      console.log('Raw PrimeNet response:', text);

      try {
        data = text ? JSON.parse(text) : {}; // Try to parse if not empty
      } catch (parseError) {
        console.error('Failed to parse PrimeNet response:', parseError);
        // Use the raw text as the error message if it's not JSON
        data = { 
          message: text || 'Invalid response from payment provider',
          raw: text
        };
      }

      console.log('PrimeNet API response:', data);

      if (!response.ok || !data.transaction_reference) {
        // Create failed disbursement record
        const disbursement = await prisma.loanDisbursement.create({
          data: {
            loanApplicationId: loanApplication.id,
            amountDisbursed: amount,
            disbursementDate: new Date(),
            approvedById: parseInt(session.userId),
            status: 'FAILED',
            otpSent: text.substring(0, 255) // Store first 255 chars of response as OTP
          }
        });

        return NextResponse.json({ 
          error: data.message || text || 'Failed to initiate loan disbursement',
          details: {
            statusCode: response.status,
            response: data,
            rawResponse: text
          },
          disbursement
        }, { status: response.status });
      }

      // Create loan disbursement record
      const disbursement = await prisma.loanDisbursement.create({
        data: {
          loanApplicationId: loanApplication.id,
          amountDisbursed: amount,
          disbursementDate: new Date(),
          approvedById: parseInt(session.userId),
          status: 'PENDING',
          otpSent: data.transaction_reference
        }
      });

      // Update loan application status
      await prisma.loanApplication.update({
        where: { id: loanApplication.id },
        data: {
          status: 'DISBURSED'
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Loan disbursement initiated successfully',
        disbursement,
        transactionReference: data.transaction_reference
      });

    } catch (error: any) {
      console.error('PrimeNet API error:', error);
      
      // Create failed disbursement record
      const disbursement = await prisma.loanDisbursement.create({
        data: {
          loanApplicationId: loanApplication.id,
          amountDisbursed: amount,
          disbursementDate: new Date(),
          approvedById: parseInt(session.userId),
          status: 'FAILED',
          otpSent: error?.message?.substring(0, 255) || 'Unknown error'
        }
      });

      const errorMessage = error?.code === 'UND_ERR_CONNECT_TIMEOUT' 
        ? 'Connection timeout while connecting to payment provider'
        : 'Failed to connect to payment provider';

      return NextResponse.json({ 
        error: errorMessage,
        details: {
          message: error?.message || 'Unknown error',
          code: error?.code || 'UNKNOWN'
        },
        disbursement
      }, { status: 503 });
    }

  } catch (error) {
    console.error('Loan disbursement error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process loan disbursement',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

// GET endpoint to fetch all disbursements or check specific disbursement status
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const disbursementId = searchParams.get('disbursementId');

    // If no disbursementId is provided, return all disbursements
    if (!disbursementId) {
      const disbursements = await prisma.loanDisbursement.findMany({
        orderBy: {
          disbursementDate: 'desc'
        },
        include: {
          loanApplication: {
            include: {
              user: true,
              loan: true
            }
          }
        }
      });

      return NextResponse.json(disbursements);
    }

    // Get the disbursement record
    const disbursement = await prisma.loanDisbursement.findFirst({
      where: { disbursementId },
      include: {
        loanApplication: {
          include: {
            user: true,
            loan: true
          }
        }
      }
    });

    if (!disbursement) {
      return NextResponse.json({ error: 'Disbursement not found' }, { status: 404 });
    }

    // Check disbursement status from PrimeNet if transaction reference exists
    if (disbursement.transactionReference) {
      const response = await fetch(`${PRIMENET_BASE_URL}/api/v2/transaction/status/${disbursement.transactionReference}`, {
        headers: {
          'X-Authorization': API_KEY || ''
        }
      });

      const data = await response.json();
      console.log('PrimeNet status check response:', data);

      if (!response.ok) {
        return NextResponse.json({ 
          error: data.message || 'Failed to check disbursement status',
          details: data
        }, { status: response.status });
      }

      // Map PrimeNet status to our status
      let status = 'PENDING';
      if (data.status_code === 200 && data.final_status === 300) {
        status = 'SUCCESS';
      } else if (data.status_code === 400 || data.final_status === 400) {
        status = 'FAILED';
      }

      // Update disbursement status if it has changed
      if (status !== disbursement.status) {
        await prisma.loanDisbursement.update({
          where: { id: disbursement.id },
          data: {
            status,
            completedAt: status === 'SUCCESS' ? new Date() : null
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      disbursement
    });

  } catch (error) {
    console.error('Disbursement fetch/status check error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch disbursement data',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
} 