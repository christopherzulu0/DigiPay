import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import axios from "axios"
import prisma from "@/lib/prisma"
import { Knock } from "@knocklabs/node"

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const pageSize = parseInt(searchParams.get("pageSize") || "10")

    const [contributions, total] = await Promise.all([
      prisma.contribution.findMany({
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
          accountTransaction: {
            select: {
              referenceNumber: true,
            },
          },
        },
        orderBy: {
          contributionDate: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.contribution.count(),
    ])

    const formattedContributions = contributions.map((contribution) => ({
      id: `PMT-IN-${contribution.id}`,
      date: contribution.contributionDate.toISOString(),
      amount: contribution.amount,
      status: contribution.status.toLowerCase(),
      category: contribution.category || "contribution",
      gateway: contribution.paymentMethod || "cash",
      group: contribution.cooperative.name,
      payer: `${contribution.user.firstName} ${contribution.user.lastName}`,
      reference: contribution.accountTransaction?.referenceNumber || `CONT-${contribution.id}`,
      description: `Payment for ${contribution.category || "contribution"}`,
      payerAvatar: null,
    }))

    return NextResponse.json({
      payments: formattedContributions,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    })
  } catch (error) {
    console.error("Error fetching contributions:", error)
    return NextResponse.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    const clerkUser = await currentUser();

    if (!session || !session.userId || !clerkUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount, paymentMethod, referenceNumber, category } = await req.json();
    console.log("Received contribution data:", { amount, paymentMethod, referenceNumber, category });

    if (!amount || !paymentMethod) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const numericAmount = Number.parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkUserId: session.userId },
      include: {
        cooperatives: {
          where: { status: "APPROVED" },
          select: { cooperativeId: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.cooperatives.length === 0) {
      return NextResponse.json({ error: 'User is not a member of any cooperative' }, { status: 403 });
    }

    // For now, use the first cooperative the user is a member of
    const targetCooperativeId = user.cooperatives[0].cooperativeId;

    // Generate a reference number if not provided
    const finalReferenceNumber = referenceNumber || `CONT-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    const contribution = await prisma.$transaction(async (tx) => {
      // Create transaction record
      const transaction = await tx.accountTransaction.create({
        data: {
          userId: user.id,
          amount: numericAmount,
          transactionTypeId: 1, // Assuming 1 is for contributions
          referenceNumber: finalReferenceNumber,
          transactionDate: new Date(),
        },
      })

      // Create contribution record with category stored in the proper category field
      return await tx.contribution.create({
        data: {
          userId: user.id,
          amount: numericAmount,
          paymentMethod,
          status: "Approved",
          transactionId: transaction.id,
          cooperativeId: targetCooperativeId,
          contributionDate: new Date(),
          category: category || "General", // Use the proper category field
        },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          accountTransaction: true,
          cooperative: {
            select: {
              name: true,
            },
          },
        },
      })
    })

    // Send notification to cooperative admins
    try {
      const knockApiKey = process.env.KNOCK_SECRET_API_KEY;
      if (knockApiKey) {
        const knock = new Knock(knockApiKey);
        
        const cooperativeAdmins = await prisma.user.findMany({
          where: {
            cooperatives: {
              some: {
                cooperativeId: targetCooperativeId,
                role: "GROUP_ADMIN",
              },
            },
          },
        });

        // Create recipients array and filter out any invalid entries
        const recipients = cooperativeAdmins.map(admin => ({
          id: admin.id.toString(),
          name: `${admin.firstName || ''} ${admin.lastName || ''}`.trim(),
          email: admin.email
        })).filter(recipient => recipient.email);

        // Only send notification if we have valid recipients
        if (recipients && recipients.length > 0) {
          console.log("Sending notification to recipients:", recipients);
          
          await knock.workflows.trigger('contribution', {
            data: {
              amount: numericAmount,
              paymentMethod,
              referenceNumber: finalReferenceNumber,
              contributorName: `${user.firstName} ${user.lastName}`,
              cooperativeName: contribution.cooperative?.name || "Your Cooperative"
            },
            recipients: recipients
          });
        } else {
          console.log("No valid recipients found for notification");
        }
      }
    } catch (knockError) {
      console.error("Error sending notification:", knockError);
      // Don't fail the request if notification fails
    }

    return NextResponse.json({
      success: true,
      contribution: {
        id: contribution.id,
        amount: contribution.amount,
        paymentMethod: contribution.paymentMethod,
        status: contribution.status,
        date: contribution.contributionDate,
        referenceNumber: contribution.accountTransaction.referenceNumber,
        category: category, // Include category in the response
      },
    });
  } catch (error) {
    console.error("Error creating contribution:", error);
    return NextResponse.json(
      {
        error: "Failed to create contribution",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await auth();

    if (!session || session.userId === null) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { clerkUserId: session?.userId },
      select: {
        id: true,
        role: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Check if user has appropriate role
    if (user.role !== "ADMIN" && user.role !== "CONTRIBUTION_ADMIN") {
      return NextResponse.json({ error: "Not authorized. Requires ADMIN or CONTRIBUTION_ADMIN role." }, { status: 403 })
    }

    const body = await request.json()
    const { id, status, notes, nextPaymentDate, nextPaymentAmount, allocations } = body

    if (!id) {
      return NextResponse.json({ error: "Contribution ID is required" }, { status: 400 })
    }

    // Validate allocations if provided
    if (allocations) {
      if (!Array.isArray(allocations)) {
        return NextResponse.json({ error: "Allocations must be an array" }, { status: 400 })
      }

      for (const allocation of allocations) {
        if (!allocation.month || !allocation.amount) {
          return NextResponse.json({ error: "Each allocation must have month and amount" }, { status: 400 })
        }
      }
    }

    const contribution = await prisma.contribution.update({
      where: { id: Number.parseInt(id) },
      data: {
        status: status || undefined,
        notes: notes || undefined,
        nextPaymentDate: nextPaymentDate ? new Date(nextPaymentDate) : undefined,
        nextPaymentAmount: nextPaymentAmount ? Number.parseFloat(nextPaymentAmount) : undefined,
        allocations: allocations
          ? {
              createMany: {
                data: allocations.map((allocation: { month: string; amount: number }) => ({
                  userId: user.id,
                  month: new Date(allocation.month),
                  amount: Number.parseFloat(allocation.amount.toString()),
                })),
              },
            }
          : undefined,
        ...(status === "APPROVED"
          ? {
              approvedById: user.id,
              approvedAt: new Date(),
            }
          : {}),
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            memberId: true,
          },
        },
        accountTransaction: true,
        approvedBy: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        allocations: true,
        goal: {
          select: {
            id: true,
            category: true,
            targetAmount: true,
            endDate: true,
          },
        },
        cooperative: {
          select: {
            name: true,
          },
        },
      },
    })

    return NextResponse.json(contribution)
  } catch (error) {
    console.error("Error updating contribution:", error)
    return NextResponse.json(
      { error: "Failed to update contribution", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}

