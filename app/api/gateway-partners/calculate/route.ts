import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import axios from "axios";

// Define transaction interface to fix TypeScript errors
interface Transaction {
  id: number;
  transactionDate: string;
  amount: number;
  status: string;
  transactionType: {
    name: string;
  };
  cooperative: {
    name: string;
  };
  cooperativeMember: {
    name: string;
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get("partnerId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const timePeriod = searchParams.get("timePeriod") || "monthly";

    console.log("Received request with params:", { partnerId, startDate, endDate, timePeriod });

    if (!partnerId) {
      return NextResponse.json(
        { error: "Partner ID is required" },
        { status: 400 }
      );
    }

    // Get the partner details
    const partner = await prisma.gatewayPartner.findUnique({
      where: { id: partnerId },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Partner not found" },
        { status: 404 }
      );
    }

    console.log("Found partner:", partner);

    // Calculate date range based on time period
    let startDateObj = new Date();
    let endDateObj = new Date();
    
    if (startDate && endDate) {
      // Use the provided dates
      startDateObj = new Date(startDate);
      endDateObj = new Date(endDate);
      
      // Set end date to end of day to include all transactions on that day
      endDateObj.setHours(23, 59, 59, 999);
    } else {
      // Default to last month if no dates provided
      startDateObj = new Date();
      startDateObj.setMonth(startDateObj.getMonth() - 1);
      startDateObj.setHours(0, 0, 0, 0);
      
      endDateObj = new Date();
      endDateObj.setHours(23, 59, 59, 999);
    }

    console.log("Date range:", { startDateObj, endDateObj });

    // Fetch transactions from the database directly
    // This is more reliable than using the external API
    const transactions = await prisma.accountTransaction.findMany({
      where: {
        transactionDate: {
          gte: startDateObj,
          lte: endDateObj,
        }
      },
      select: {
        id: true,
        amount: true,
        transactionDate: true,
      },
    });

    console.log(`Found ${transactions.length} transactions in database`);

    // Calculate transaction count and volume
    const transactionCount = transactions.length;
    const transactionVolume = transactions.reduce((sum, transaction) => {
      // Handle different transaction formats
      if (typeof transaction.amount === 'number') {
        return sum + transaction.amount;
      } else if (transaction.amount && typeof transaction.amount === 'string') {
        return sum + parseFloat(transaction.amount);
      }
      return sum;
    }, 0);

    console.log(`Transaction count: ${transactionCount}, Volume: ${transactionVolume}`);

    // Calculate commission based on agreement type and rate
    let calculatedCommission = 0;
    const { agreementType, rate } = partner;

    console.log("Calculating commission with:", { agreementType, rate, partnerId });

    try {
      switch (agreementType) {
        case "Percentage":
          // Extract percentage value from rate string (e.g., "2.5%" -> 2.5)
          const percentageRate = parseFloat(rate.replace('%', '')) / 100;
          calculatedCommission = transactionVolume * percentageRate;
          console.log(`Percentage calculation: ${transactionVolume} * ${percentageRate} = ${calculatedCommission}`);
          break;
          
        case "Tiered":
          // Handle tiered rates (e.g., "1.8% - 2.3%")
          // For simplicity, we'll use the average of the range
          const tieredRates = rate.split('-').map(r => parseFloat(r.trim().replace('%', '')));
          const avgRate = tieredRates.reduce((sum, val) => sum + val, 0) / tieredRates.length / 100;
          calculatedCommission = transactionVolume * avgRate;
          console.log(`Tiered calculation: ${transactionVolume} * ${avgRate} = ${calculatedCommission}`);
          break;
          
        case "Fixed + Percentage":
          // Handle different formats: "$500 + 1.5%" or "500 + 1.5%" or just a number like "3"
          if (rate.includes('+')) {
            // Format with + sign
            const parts = rate.split('+').map(part => part.trim());
            if (parts.length >= 2) {
              const fixedPart = parseFloat(parts[0].replace(/[^0-9.]/g, ''));
              const percentagePart = parseFloat(parts[1].replace(/[^0-9.]/g, '')) / 100;
              calculatedCommission = fixedPart + (transactionVolume * percentagePart);
              console.log(`Fixed + Percentage calculation: ${fixedPart} + (${transactionVolume} * ${percentagePart}) = ${calculatedCommission}`);
            } else {
              console.error("Invalid rate format for Fixed + Percentage:", rate);
              calculatedCommission = 0;
            }
          } else {
            // Simple number format - treat as percentage
            const percentageRate = parseFloat(rate) / 100;
            calculatedCommission = transactionVolume * percentageRate;
            console.log(`Simple percentage calculation: ${transactionVolume} * ${percentageRate} = ${calculatedCommission}`);
          }
          break;
          
        case "Fixed":
        case "Fixed Amount":
          // Handle fixed amount (e.g., "$1000")
          calculatedCommission = parseFloat(rate.replace(/[^0-9.]/g, ''));
          console.log(`Fixed amount calculation: ${calculatedCommission}`);
          break;
          
        default:
          console.error("Unknown agreement type:", agreementType);
          calculatedCommission = 0;
      }
    } catch (error) {
      console.error("Error calculating commission:", error);
      calculatedCommission = 0;
    }

    console.log(`Calculated commission for partner ${partnerId}: ${calculatedCommission}`);

    return NextResponse.json({
      partnerId,
      agreementType,
      rate,
      transactionCount,
      transactionVolume,
      calculatedCommission,
      timePeriod,
      dateRange: {
        start: startDateObj,
        end: endDateObj
      }
    });
  } catch (error) {
    console.error("Error calculating commission:", error);
    return NextResponse.json(
      { error: "Failed to calculate commission" },
      { status: 500 }
    );
  }
} 