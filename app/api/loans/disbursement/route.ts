import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

// Get API configuration from environment variables
const PRIMENET_BASE_URL = process.env.PRIMENET_API_URL || 'https://api.primenetpay.com';
const API_KEY = process.env.PRIMENET_API_KEY;
const FETCH_TIMEOUT = 30000; // Increase timeout to 30 seconds

// Generate a unique disbursement ID
function generateDisbursementId() {
  return `DISB${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

// Custom fetch with timeout and better error handling
async function fetchWithTimeout(url: string, options: RequestInit & { timeout?: number }) {
  const { timeout = FETCH_TIMEOUT } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    
    // Handle specific error types
    if (error.name === 'AbortError') {
      throw new Error('Request timed out while connecting to payment provider');
    }
    if (error.code === 'UND_ERR_CONNECT_TIMEOUT') {
      throw new Error('Connection timeout while connecting to payment provider');
    }
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Could not connect to payment provider - connection refused');
    }
    
    // For any other error
    throw new Error(`Payment provider connection error: ${error.message}`);
  }
}

// Mock successful response for testing (remove in production)
async function mockPrimeNetResponse(payload: any) {
  return {
    ok: true,
    async text() {
      return JSON.stringify({
        status: "success",
        message: "Transaction processed successfully",
        transaction_reference: payload.external_reference,
      });
    }
  };
}

export async function POST(req: Request) {
  let disbursement = null;

  try {
    // Get Clerk user ID
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return new NextResponse(
        JSON.stringify({ 
          error: "Unauthorized",
          message: "You must be logged in to perform this action"
        }),
        { status: 401 }
      );
    }

    // Get database user ID from Clerk ID
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    });

    if (!user) {
      return new NextResponse(
        JSON.stringify({ 
          error: "User not found",
          message: "Could not find user record"
        }),
        { status: 404 }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch (error) {
      return new NextResponse(
        JSON.stringify({ 
          error: "Invalid request",
          message: "Invalid JSON payload"
        }),
        { status: 400 }
      );
    }

    const { loanApplicationId, recipientNumber, amount } = body;

    if (!loanApplicationId || !recipientNumber || !amount) {
      return new NextResponse(
        JSON.stringify({ 
          error: "Missing required fields",
          message: "Loan application ID, recipient number, and amount are required" 
        }),
        { status: 400 }
      );
    }

    // Get the loan application
    const loanApplication = await prisma.loanApplication.findUnique({
      where: { id: loanApplicationId },
      include: {
        loan: true,
        user: true,
      },
    });

    if (!loanApplication) {
      return new NextResponse(
        JSON.stringify({ 
          error: "Loan application not found",
          message: "The specified loan application does not exist" 
        }),
        { status: 404 }
      );
    }

    if (loanApplication.status !== "APPROVED") {
      return new NextResponse(
        JSON.stringify({ 
          error: "Invalid loan status",
          message: "Only approved loans can be disbursed" 
        }),
        { status: 400 }
      );
    }

    // Generate a unique reference for this disbursement
    const reference = generateDisbursementId();

    // Create disbursement record first
    disbursement = await prisma.loanDisbursement.create({
      data: {
        loanApplicationId,
        amountDisbursed: Number(amount),
        disbursementDate: new Date(),
        approvedById: user.id,
        status: "PENDING",
        otpSent: reference,
      },
      include: {
        loanApplication: {
          include: {
            user: true,
            loan: true,
          },
        },
      },
    });

    if (!API_KEY) {
      throw new Error("Payment provider API key is not configured");
    }

    // Prepare the disbursement request payload
    const payload = {
      recipient_number: recipientNumber,
      external_reference: reference,
      payment_narration: `DigiPay Loan Disbursement - ${loanApplication.loan.name}`,
      currency: "ZMW",
      amount: amount.toString(),
    };

    console.log("Making disbursement request with payload:", payload);

    // Use mock response for testing if API URL is not configured
    const primeNetResponse = !process.env.PRIMENET_API_URL 
      ? await mockPrimeNetResponse(payload)
      : await fetchWithTimeout(`${PRIMENET_BASE_URL}/api/v2/transaction/disburse`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`,
          },
          body: JSON.stringify(payload),
        });

    const text = await primeNetResponse.text();
    console.log("Payment provider response:", text);

    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (parseError) {
      data = {
        success: false,
        message: text,
        error: text,
      };
    }

    // Handle API response
    if (!primeNetResponse.ok) {
      if (disbursement) {
        await prisma.loanDisbursement.update({
          where: { id: disbursement.id },
          data: {
            status: "FAILED",
          },
        });
      }

      return new NextResponse(
        JSON.stringify({
          error: "Disbursement failed",
          message: data.message || "Failed to process disbursement",
          details: data,
        }),
        { status: 400 }
      );
    }

    // Update loan application status
    await prisma.loanApplication.update({
      where: { id: loanApplicationId },
      data: {
        status: "DISBURSED",
      },
    });

    // Update disbursement status to SUCCESS
    const updatedDisbursement = await prisma.loanDisbursement.update({
      where: { id: disbursement.id },
      data: {
        status: "SUCCESS",
      },
      include: {
        loanApplication: {
          include: {
            user: true,
            loan: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Disbursement processed successfully",
      disbursement: updatedDisbursement,
    });

  } catch (error) {
    console.error("Loan disbursement error:", error);

    // If we created a disbursement record, update it to FAILED
    if (disbursement) {
      try {
        await prisma.loanDisbursement.update({
          where: { id: disbursement.id },
          data: {
            status: "FAILED",
          },
        });
      } catch (updateError) {
        console.error("Failed to update disbursement status:", updateError);
      }
    }

    return new NextResponse(
      JSON.stringify({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Failed to process disbursement"
      }),
      { status: 500 }
    );
  }
}

// GET endpoint to fetch all disbursements or check specific disbursement status
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get('reference');

    // If no reference is provided, return all disbursements
    if (!reference) {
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
      where: { 
        otpSent: reference 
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

    if (!disbursement) {
      return NextResponse.json({ error: 'Disbursement not found' }, { status: 404 });
    }

    // Check disbursement status from PrimeNet
    const response = await fetch(`${PRIMENET_BASE_URL}/api/v2/transaction/status/${reference}`, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`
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
        data: { status }
      });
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