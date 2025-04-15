"use client"

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency } from "@/lib/utils"

interface Transaction {
  id: string
  amount: number
  transactionType: {
    name: string
  }
}

interface CategoryData {
  name: string
  value: number
  color: string
  total: number
}

const COLORS = {
  contribution: "#4f46e5",
  withdrawal: "#ec4899",
  'loan repayment': "#8b5cf6",
  'loan disbursement': "#10b981",
  deposit: "#3b82f6",
  fee: "#f59e0b",
  interest: "#ef4444",
}

const LABELS = {
  contribution: "Contributions",
  withdrawal: "Withdrawals",
  'loan repayment': "Loan Payments",
  'loan disbursement': "Loan Disbursements",
  deposit: "Deposits",
  fee: "Fees",
  interest: "Interest",
}

interface CustomizedLabelProps {
  cx: number
  cy: number
  midAngle: number
  innerRadius: number
  outerRadius: number
  percent: number
}

export function TransactionCategories() {
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState<CategoryData[]>([])

  const fetchTransactionData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/transactions')
      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }
      const result = await response.json()
      const transactions: Transaction[] = result.transactions

      // Calculate total amount for percentage
      const totalAmount = transactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0)

      // Group transactions by type and calculate percentages
      const groupedData = transactions.reduce((acc: { [key: string]: { total: number, count: number } }, tx) => {
        const type = tx.transactionType.name.toLowerCase()
        if (!acc[type]) {
          acc[type] = { total: 0, count: 0 }
        }
        acc[type].total += Math.abs(tx.amount)
        acc[type].count += 1
        return acc
      }, {})

      // Convert to chart data format
      const chartData = Object.entries(groupedData).map(([type, data]) => ({
        name: LABELS[type as keyof typeof LABELS] || type,
        value: (data.total / totalAmount) * 100,
        color: COLORS[type as keyof typeof COLORS] || "#6b7280",
        total: data.total,
        count: data.count
      }))

      // Sort by value in descending order
      chartData.sort((a, b) => b.value - a.value)
      setData(chartData)
    } catch (error) {
      console.error('Error fetching transaction data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactionData()
  }, [])

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: CustomizedLabelProps) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos((-midAngle * Math.PI) / 180)
    const y = cy + radius * Math.sin((-midAngle * Math.PI) / 180)

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-medium">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 border-b">
        <CardTitle className="text-lg">Transaction Categories</CardTitle>
        <CardDescription>Distribution by transaction type</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-[200px]">
            <Skeleton className="h-[200px] w-[200px] rounded-full" />
          </div>
        ) : (
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, entry: any) => [
                    `${value.toFixed(1)}% (${formatCurrency(entry.total)})`,
                    entry.name
                  ]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                  }}
                />
                <Legend
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                  wrapperStyle={{ fontSize: "12px", marginTop: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

