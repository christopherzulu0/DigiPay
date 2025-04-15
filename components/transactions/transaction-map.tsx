"use client"

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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

export function TransactionMap() {
  const [mapType, setMapType] = useState("category")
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

      // Process transactions based on map type
      const processedData = processTransactionData(transactions, mapType)
      setData(processedData)
    } catch (error) {
      console.error('Error fetching transaction data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const processTransactionData = (transactions: Transaction[], type: string) => {
    if (type === "category") {
      // Group by transaction type
      const typeMap = new Map()
      transactions.forEach(tx => {
        const type = tx.transactionType.name
        if (!typeMap.has(type)) {
          typeMap.set(type, 0)
        }
        typeMap.set(type, typeMap.get(type) + 1)
      })

      // Convert to array and calculate percentages
      const total = transactions.length
      return Array.from(typeMap.entries()).map(([name, value]) => ({
        name,
        value: Math.round((value / total) * 100),
        color: getTypeColor(name)
      }))
    } else if (type === "status") {
      // Group by status (using contribution status if available)
      const statusMap = new Map()
      transactions.forEach(tx => {
        const status = tx.contribution?.status || tx.status
        if (!statusMap.has(status)) {
          statusMap.set(status, 0)
        }
        statusMap.set(status, statusMap.get(status) + 1)
      })

      // Convert to array and calculate percentages
      const total = transactions.length
      return Array.from(statusMap.entries()).map(([name, value]) => ({
        name,
        value: Math.round((value / total) * 100),
        color: getStatusColor(name)
      }))
    } else {
      // Group by amount ranges
      const ranges = [
        { name: "K0 - K10,000", min: 0, max: 10000 },
        { name: "K10,000 - K50,000", min: 10000, max: 50000 },
        { name: "K50,000 - K100,000", min: 50000, max: 100000 },
        { name: "K100,000+", min: 100000, max: Infinity }
      ]

      const rangeMap = new Map()
      transactions.forEach(tx => {
        // Use the actual amount without Math.abs
        const amount = tx.amount
        const range = ranges.find(r => amount >= r.min && amount < r.max)
        if (range) {
          if (!rangeMap.has(range.name)) {
            rangeMap.set(range.name, 0)
          }
          rangeMap.set(range.name, rangeMap.get(range.name) + 1)
        }
      })

      // Convert to array and calculate percentages
      const total = transactions.length
      return Array.from(rangeMap.entries()).map(([name, value]) => ({
        name,
        value: Math.round((value / total) * 100),
        color: getRangeColor(name)
      }))
    }
  }

  const getTypeColor = (type: string) => {
    const colors = {
      "Contribution": "#4f46e5",
      "Loan Repayment": "#8b5cf6",
      "Loan Disbursement": "#ec4899",
      "Withdrawal": "#10b981",
      "Deposit": "#f59e0b",
      "Fee": "#ef4444",
      "Interest": "#6366f1"
    }
    return colors[type] || "#94a3b8"
  }

  const getStatusColor = (status: string) => {
    const colors = {
      "PENDING": "#f59e0b",
      "APPROVED": "#10b981",
      "REJECTED": "#ef4444",
      "SUCCESS": "#10b981",
      "FAILED": "#ef4444"
    }
    return colors[status] || "#94a3b8"
  }

  const getRangeColor = (range: string) => {
    const colors = {
      "K0 - K10,000": "#4f46e5",
      "K10,000 - K50,000": "#8b5cf6",
      "K50,000 - K100,000": "#ec4899",
      "K100,000+": "#10b981"
    }
    return colors[range] || "#94a3b8"
  }

  useEffect(() => {
    fetchTransactionData()
  }, [mapType])

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos((-midAngle * Math.PI) / 180)
    const y = cy + radius * Math.sin((-midAngle * Math.PI) / 180)

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-medium">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  if (isLoading) {
    return <div className="h-[300px] flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="p-4">
      <Tabs defaultValue="category" value={mapType} onValueChange={setMapType} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="category">By Category</TabsTrigger>
          <TabsTrigger value="status">By Status</TabsTrigger>
          <TabsTrigger value="method">By Amount</TabsTrigger>
        </TabsList>
        <TabsContent value="category" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, "Percentage"]}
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
        </TabsContent>
        <TabsContent value="status" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, "Percentage"]}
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
        </TabsContent>
        <TabsContent value="method" className="mt-0">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value}%`, "Percentage"]}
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
        </TabsContent>
      </Tabs>
    </div>
  )
}

