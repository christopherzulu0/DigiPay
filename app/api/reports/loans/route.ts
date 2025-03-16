import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"
import * as XLSX from 'xlsx'
import { format } from "date-fns"

export async function GET(request: Request) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const fileFormat = searchParams.get('format') || 'xlsx'

    console.log("Received startDate:", startDate) // Debug log
    console.log("Received endDate:", endDate) // Debug log
    console.log("Received fileFormat:", fileFormat) // Debug log

    // Get user's cooperative
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const membership = await prisma.cooperativeMember.findFirst({
      where: {
        userId: user.id,
        status: "APPROVED"
      },
      select: { cooperativeId: true }
    })

    if (!membership) {
      return NextResponse.json({ error: "No cooperative found" }, { status: 404 })
    }

    console.log("User ID:", user.id);
    console.log("Cooperative ID:", membership.cooperativeId);
    console.log("Start Date:", startDate);
    console.log("End Date:", endDate);

    // Get loan applications
    const loans = await prisma.loanApplication.findMany({
      where: {
        cooperativeId: membership.cooperativeId,
        submittedAt: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      },
      include: {
        member: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        submittedAt: 'desc'
      }
    })

    // Log the loans data for debugging
    console.log("Loans fetched:", loans);

    if (!loans || loans.length === 0) {
      return NextResponse.json({ 
        error: "No loan applications found for the selected date range" 
      }, { status: 404 })
    }

    // Transform data
    const data = loans.map(loan => ({
      'Application Date': loan.submittedAt ? format(loan.submittedAt, 'yyyy-MM-dd') : 'N/A',
      'Member Name': `${loan.member.user.firstName} ${loan.member.user.lastName}`,
      'Email': loan.member.user.email,
      'Amount': loan.amount,
      'Status': loan.status,
      'Purpose': loan.purpose || 'N/A',
      'Duration (Months)': loan.duration || 'N/A',
      'Interest Rate (%)': loan.interestRate || 'N/A'
    }))

    if (fileFormat === 'csv') {
      // Generate CSV
      const ws = XLSX.utils.json_to_sheet(data)
      const csv = XLSX.utils.sheet_to_csv(ws)
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="loan-applications-report.csv"`
        }
      })
    } else {
      // Generate Excel
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(data)

      // Add column widths
      const colWidths = [
        { wch: 15 }, // Application Date
        { wch: 25 }, // Member Name
        { wch: 30 }, // Email
        { wch: 15 }, // Amount
        { wch: 10 }, // Status
        { wch: 30 }, // Purpose
        { wch: 15 }, // Duration
        { wch: 15 }  // Interest Rate
      ]
      ws['!cols'] = colWidths

      XLSX.utils.book_append_sheet(wb, ws, 'Loan Applications')
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      return new Response(buf, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="loan-applications-report.xlsx"`
        }
      })
    }
  } catch (error) {
    console.error("Error generating loans report:", error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Failed to generate report"
    }, { status: 500 })
  }
} 