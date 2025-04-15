"use client"

import { useState, useEffect } from "react"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowDownRight, ArrowUpRight, CreditCard, Tag, Wallet, FileText } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface Transaction {
  id: string
  transactionDate: string
  amount: number
  status: string
  contribution?: {
    status: string
    category: string
  }
  transactionType: {
    name: string
  }
}

interface TransactionData {
  [key: string]: Transaction[]
}

export function TransactionCalendar() {
  const [date, setDate] = useState<Date>(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [transactionData, setTransactionData] = useState<TransactionData>({})
  const [isLoading, setIsLoading] = useState(true)

  const fetchTransactionData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/transactions')
      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }
      const result = await response.json()
      const transactions = result.transactions

      // Group transactions by date with proper timezone handling
      const groupedData: TransactionData = {}
      transactions.forEach((tx: Transaction) => {
        // Convert UTC date to local date string
        const txDate = new Date(tx.transactionDate)
        const localDate = new Date(txDate.getTime() - (txDate.getTimezoneOffset() * 60000))
        const dateStr = localDate.toISOString().split('T')[0]
        
        if (!groupedData[dateStr]) {
          groupedData[dateStr] = []
        }
        groupedData[dateStr].push(tx)
      })

      setTransactionData(groupedData)
    } catch (error) {
      console.error('Error fetching transaction data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactionData()
  }, [])

  const handleSelect = (day: Date | null) => {
    setSelectedDate(day)
  }

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'contribution':
        return <ArrowUpRight className="h-4 w-4 text-green-500" />
      case 'withdrawal':
        return <ArrowDownRight className="h-4 w-4 text-red-500" />
      case 'loan repayment':
        return <CreditCard className="h-4 w-4 text-blue-500" />
      case 'loan disbursement':
        return <Wallet className="h-4 w-4 text-purple-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      contribution: "Contribution",
      withdrawal: "Withdrawal",
      'loan repayment': "Loan Repayment",
      'loan disbursement': "Loan Disbursement",
      deposit: "Deposit",
      fee: "Fee",
      interest: "Interest",
    }
    return labels[type.toLowerCase()] || type
  }

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "COMPLETED":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800">
            Completed
          </Badge>
        )
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="text-yellow-600 border-yellow-600 hover:bg-yellow-100 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800"
          >
            Pending
          </Badge>
        )
      case "FAILED":
        return (
          <Badge
            variant="destructive"
            className="bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
          >
            Failed
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
      <div>
        <Calendar
          mode="single"
          selected={selectedDate || undefined}
          onSelect={(day: Date | undefined) => handleSelect(day || null)}
          month={date}
          onMonthChange={setDate}
          className="rounded-md border"
          modifiers={{
            hasTransactions: (date) => {
              // Convert the calendar date to local date string
              const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000))
              const dateStr = localDate.toISOString().split("T")[0]
              return !!transactionData[dateStr]
            },
          }}
          modifiersStyles={{
            hasTransactions: {
              fontWeight: "bold",
              backgroundColor: "rgba(79, 70, 229, 0.1)",
              color: "#4f46e5",
              borderRadius: "0.25rem",
            },
          }}
        />
      </div>
      <div>
        {selectedDate ? (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">
              Transactions on{" "}
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h3>
            <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {(() => {
                // Convert selected date to local date string
                const localDate = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000))
                const dateStr = localDate.toISOString().split("T")[0]
                return transactionData[dateStr] ? (
                  transactionData[dateStr].map((transaction) => (
                    <Card key={transaction.id} className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            {getTypeIcon(transaction.transactionType.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">{getTypeLabel(transaction.transactionType.name)}</p>
                            <p className="text-xs text-muted-foreground">{transaction.id}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{formatCurrency(transaction.amount)}</p>
                            {getStatusBadge(transaction.status)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground">No transactions on this date</p>
                )
              })()}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">Select a date to view transactions</p>
          </div>
        )}
      </div>
    </div>
  )
}

