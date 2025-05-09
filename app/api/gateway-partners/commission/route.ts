import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      partnerId,
      partnerName,
      startDate,
      endDate,
      transactionCount,
      transactionVolume,
      calculatedCommission,
      additionalCommission,
      totalCommission,
      timePeriod
    } = body;

    if (!partnerId || !partnerName || !calculatedCommission) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Save the commission calculation to the database
    const savedCommission = await prisma.gatewayPartnerCommission.create({
      data: {
        partnerId,
        partnerName,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        transactionCount,
        transactionVolume,
        calculatedCommission,
        additionalCommission,
        totalCommission,
        timePeriod,
        calculatedAt: new Date()
      }
    });

    return NextResponse.json(savedCommission);
  } catch (error) {
    console.error("Error saving commission calculation:", error);
    return NextResponse.json(
      { error: "Failed to save commission calculation" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get("partnerId");

    // Get commission calculations from the database
    const commissions = await prisma.gatewayPartnerCommission.findMany({
      where: partnerId ? { partnerId } : undefined,
      orderBy: { calculatedAt: 'desc' },
      take: 100 // Limit to the most recent 100 calculations
    });

    return NextResponse.json(commissions);
  } catch (error) {
    console.error("Error fetching commission calculations:", error);
    return NextResponse.json(
      { error: "Failed to fetch commission calculations" },
      { status: 500 }
    );
  }
} 
