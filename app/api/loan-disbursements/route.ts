import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { auth } from "@clerk/nextjs/server"

// CREATE: Create a new loan disbursement
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const loanDisbursement = await prisma.loanDisbursement.create({
      data: {
        loanApplicationId: body.loanApplicationId,
        amountDisbursed: body.amountDisbursed,
        disbursementDate: new Date(),
        approvedById: body.approvedById,
        otpSent: body.otpSent,
        status: 'Pending',
      },
    });
    return NextResponse.json(loanDisbursement);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating loan disbursement' }, { status: 500 });
  }
}

// READ: Get all loan disbursements
export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")
    const group = searchParams.get("group") || "all"
    const status = searchParams.get("status") || "all"
    const fromDate = searchParams.get("fromDate")
    const toDate = searchParams.get("toDate")

    // Build where clause for filtering
    const where: any = {}

    if (group !== "all") {
      where.loanApplication = {
        cooperativeId: parseInt(group),
      }
    }

    if (status !== "all") {
      where.status = status
    }

    if (fromDate && toDate) {
      where.disbursementDate = {
        gte: new Date(fromDate),
        lte: new Date(toDate),
      }
    }

    const [disbursements, total] = await Promise.all([
      prisma.loanDisbursement.findMany({
        where,
        include: {
          loanApplication: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
              cooperative: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          disbursementDate: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.loanDisbursement.count({ where }),
    ])

    const formattedDisbursements = disbursements.map((disbursement) => ({
      id: `PMT-IN-${disbursement.id}`,
      date: disbursement.disbursementDate.toISOString(),
      amount: disbursement.amountDisbursed,
      status: disbursement.status.toLowerCase(),
      category: "loan disbursement",
      gateway: "bank",
      group: disbursement.loanApplication.cooperative.name,
      payer: `${disbursement.loanApplication.user.firstName} ${disbursement.loanApplication.user.lastName}`,
      reference: `LOAN-${disbursement.loanApplicationId}`,
      description: "Loan Disbursement",
      payerAvatar: null,
    }))

    return NextResponse.json({
      payments: formattedDisbursements,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("Error fetching loan disbursements:", error)
    return NextResponse.json(
      { error: "Failed to fetch loan disbursements" },
      { status: 500 }
    )
  }
} 