"use client"

import { useState, useEffect } from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatCurrency } from "@/lib/utils"

interface Transaction {
  id: string
  amount: number
  transactionDate: string
  transactionType: {
    name: string
  }
}

interface TrendData {
  name: string
  incoming: number
  outgoing: number
}

export function TransactionTrends() {
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState<TrendData[]>([])
  const [period, setPeriod] = useState("week")

  const fetchTransactionData = async () => {
    try {
    setIsLoading(true)
      const response = await fetch('/api/transactions')
      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }
      const result = await response.json()
      const transactions: Transaction[] = result.transactions

      // Process transactions based on selected period
      const processedData = processTransactionsByPeriod(transactions, period)
      setData(processedData)
    } catch (error) {
      console.error('Error fetching transaction data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const processTransactionsByPeriod = (transactions: Transaction[], period: string): TrendData[] => {
    const now = new Date()
    let startDate = new Date()
    let interval: string

    switch (period) {
      case "week":
        startDate.setDate(now.getDate() - 7)
        interval = "day"
        break
      case "month":
        startDate.setDate(now.getDate() - 30)
        interval = "week"
        break
      case "year":
        startDate.setFullYear(now.getFullYear() - 1)
        interval = "month"
        break
      default:
        startDate.setDate(now.getDate() - 7)
        interval = "day"
    }

    // Filter transactions within the date range
    const filteredTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.transactionDate)
      return txDate >= startDate && txDate <= now
    })

    // Group transactions by interval
    const groupedData = new Map<string, { incoming: number; outgoing: number }>()
    
    filteredTransactions.forEach(tx => {
      const date = new Date(tx.transactionDate)
      let key: string

      switch (interval) {
        case "day":
          key = date.toLocaleDateString('en-US', { weekday: 'short' })
          break
        case "week":
          const weekNumber = Math.floor((date.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1
          key = `Week ${weekNumber}`
          break
        case "month":
          key = date.toLocaleDateString('en-US', { month: 'short' })
          break
        default:
          key = date.toLocaleDateString('en-US', { weekday: 'short' })
      }

      if (!groupedData.has(key)) {
        groupedData.set(key, { incoming: 0, outgoing: 0 })
      }

      const current = groupedData.get(key)!
      if (tx.amount > 0) {
        current.incoming += tx.amount
      } else {
        current.outgoing += Math.abs(tx.amount)
      }
    })

    // Convert to array format for the chart
    return Array.from(groupedData.entries()).map(([name, values]) => ({
      name,
      incoming: values.incoming,
      outgoing: values.outgoing
    }))
  }

  useEffect(() => {
    fetchTransactionData()
  }, [period])

  return (
    <Card className="overflow-hidden border-0 shadow-md">
      <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Transaction Trends</CardTitle>
            <CardDescription>Cash flow over time</CardDescription>
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[120px] h-8 text-xs">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-[200px] w-full" />
          </div>
        ) : (
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `K${value / 1000}`}
                  tickLine={false}
                  axisLine={false}
                />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip
                  formatter={(value) => [formatCurrency(value as number), ""]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorIncoming)"
                  name="Incoming"
                />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  stroke="#ef4444"
                  fillOpacity={1}
                  fill="url(#colorOutgoing)"
                  name="Outgoing"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

