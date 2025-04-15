import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const transactions = await prisma.accountTransaction.findMany({
      include: {
        transactionType: true,
        cooperative: true,
        cooperativeMember: true,
      },
      orderBy: {
        transactionDate: 'desc'
      }
    })

    // Convert transactions to CSV format
    const headers = ['ID', 'Date', 'Type', 'Amount', 'Status', 'Cooperative', 'Member']
    const rows = transactions.map(tx => [
      tx.id,
      tx.transactionDate.toISOString(),
      tx.transactionType.name,
      tx.amount,
      tx.status,
      tx.cooperative?.name || 'N/A',
      tx.cooperativeMember?.name || 'N/A'
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="transactions.csv"'
      }
    })
  } catch (error) {
    console.error('Error exporting transactions:', error)
    return NextResponse.json(
      { error: "Failed to export transactions" },
      { status: 500 }
    )
  }
} 