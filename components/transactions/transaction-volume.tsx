"use client"

import { useState, useEffect } from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils"

interface Transaction {
  id: string
  transactionDate: string
  amount: number
  status: string
  transactionType: {
    name: string
  }
}

export function TransactionVolume() {
  const [period, setPeriod] = useState("monthly")
  const [data, setData] = useState([])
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

      // Process transactions based on period
      const processedData = processTransactionData(transactions, period)
      setData(processedData)
    } catch (error) {
      console.error('Error fetching transaction data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const processTransactionData = (transactions: Transaction[], period: string) => {
    const now = new Date()
    let data = []

    if (period === "daily") {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" })
        const dateStr = date.toISOString().split('T')[0]

        const dayTransactions = transactions.filter(tx => 
          tx.transactionDate.startsWith(dateStr)
        )

        const incoming = dayTransactions
          .filter(tx => tx.amount > 0)
          .reduce((sum, tx) => sum + tx.amount, 0)

        const outgoing = dayTransactions
          .filter(tx => tx.amount < 0)
          .reduce((sum, tx) => sum + Math.abs(tx.amount), 0)

        data.push({
          name: dayName,
          incoming,
          outgoing,
          net: incoming - outgoing,
        })
      }
    } else if (period === "weekly") {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - (i * 7))
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekEnd.getDate() + 6)

        const weekTransactions = transactions.filter(tx => {
          const txDate = new Date(tx.transactionDate)
          return txDate >= weekStart && txDate <= weekEnd
        })

        const incoming = weekTransactions
          .filter(tx => tx.amount > 0)
          .reduce((sum, tx) => sum + tx.amount, 0)

        const outgoing = weekTransactions
          .filter(tx => tx.amount < 0)
          .reduce((sum, tx) => sum + Math.abs(tx.amount), 0)

        data.push({
          name: `Week ${4 - i}`,
          incoming,
          outgoing,
          net: incoming - outgoing,
        })
      }
    } else {
      // Last 6 months
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      const currentMonth = new Date().getMonth()

      for (let i = 5; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12
        const monthTransactions = transactions.filter(tx => {
          const txDate = new Date(tx.transactionDate)
          return txDate.getMonth() === monthIndex && txDate.getFullYear() === now.getFullYear()
        })

        const incoming = monthTransactions
          .filter(tx => tx.amount > 0)
          .reduce((sum, tx) => sum + tx.amount, 0)

        const outgoing = monthTransactions
          .filter(tx => tx.amount < 0)
          .reduce((sum, tx) => sum + Math.abs(tx.amount), 0)

        data.push({
          name: months[monthIndex],
          incoming,
          outgoing,
          net: incoming - outgoing,
        })
      }
    }

    return data
  }

  useEffect(() => {
    fetchTransactionData()
  }, [period])

  if (isLoading) {
    return <div className="h-[300px] flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="p-4">
      <Tabs defaultValue="monthly" value={period} onValueChange={setPeriod} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
        <TabsContent value="daily" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), ""]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#4f46e5"
                  fillOpacity={1}
                  fill="url(#colorIncoming)"
                  name="Incoming"
                />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  stroke="#ec4899"
                  fillOpacity={1}
                  fill="url(#colorOutgoing)"
                  name="Outgoing"
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorNet)"
                  name="Net Balance"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
        <TabsContent value="weekly" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), ""]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#4f46e5"
                  fillOpacity={1}
                  fill="url(#colorIncoming)"
                  name="Incoming"
                />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  stroke="#ec4899"
                  fillOpacity={1}
                  fill="url(#colorOutgoing)"
                  name="Outgoing"
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorNet)"
                  name="Net Balance"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
        <TabsContent value="monthly" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={formatCurrency} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), ""]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#4f46e5"
                  fillOpacity={1}
                  fill="url(#colorIncoming)"
                  name="Incoming"
                />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  stroke="#ec4899"
                  fillOpacity={1}
                  fill="url(#colorOutgoing)"
                  name="Outgoing"
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  stroke="#10b981"
                  fillOpacity={1}
                  fill="url(#colorNet)"
                  name="Net Balance"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

