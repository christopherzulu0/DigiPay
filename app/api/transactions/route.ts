import { NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const user = await currentUser()
    
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view transactions" },
        { status: 401 }
      )
    }

    console.log('Fetching transactions for user:', user.id)

    // Fetch transactions from the database
    const transactions = await prisma.accountTransaction.findMany({
      include: { // Ensure all required relations are included
        transactionType: true,
        user: {
          include: {
            cooperativeMemberships: {
              include: {
                cooperative: true
              }
            }
          }
        },
        loanApplication: {
          include: {
            cooperative: true
          }
        },
        contribution: true
      },
      orderBy: {
        transactionDate: 'desc' // Consider adding error handling or default values in case fields are missing.
      }
    })

    console.log(`Found ${transactions.length} transactions`)

    // Transform transactions for the frontend
    const formattedTransactions = transactions.map(tx => ({
      id: tx.id,
      transactionDate: tx.transactionDate,
      amount: tx.amount || 0, // Provide a default value if amount is null or undefined
      status: tx.loanApplication?.status || 'COMPLETED', // Provide a default value if loanApplication.status is null or undefined
      transactionType: {
        name: tx.transactionType?.name || 'Unknown Type' // Provide a default value if transactionType.name is null or undefined
      },
      cooperative: tx.loanApplication?.cooperative 
        ? {
            name: tx.loanApplication.cooperative.name 
          } 
        : tx.user?.memberships?.[0]?.cooperative // Optional chaining to prevent errors 
          ? {
              name: tx.user.memberships[0].cooperative.name 
            } 
          : null,
      cooperativeMember: tx.user 
        ? {
            name: `${tx.user.firstName} ${tx.user.lastName}` 
          } 
        : null
    }))

    return NextResponse.json({ transactions: formattedTransactions })
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return NextResponse.json(
      { 
        error: "Failed to fetch transactions",
        details: error instanceof Error ? error.message : undefined // Include error details for debugging
      },
      { status: 500 }
    )
  }
} 
