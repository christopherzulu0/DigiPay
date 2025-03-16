"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface LoanPerformanceData {
  name: string
  value: number
  count: number
}

const COLORS = {
  APPROVED: "#22c55e",
  PENDING: "#f59e0b",
  REJECTED: "#ef4444",
}

const STATUS_LABELS = {
  APPROVED: "Approved",
  PENDING: "Pending",
  REJECTED: "Rejected",
}

export function LoanPerformance() {
  const [data, setData] = useState<LoanPerformanceData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalApplications, setTotalApplications] = useState(0)

  const fetchLoanPerformance = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/cooperative/loans/performance")

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to fetch loan performance data")
      }

      const performanceData = await response.json()

      if (!Array.isArray(performanceData)) {
        throw new Error("Invalid data format received")
      }

      const total = performanceData.reduce((sum, item) => sum + item.count, 0)
      setTotalApplications(total)
      setData(performanceData)
      setError(null)
    } catch (err) {
      console.error("Error fetching loan performance:", err)
      setError(err instanceof Error ? err.message : "Failed to load loan performance data")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLoanPerformance()
  }, [fetchLoanPerformance])

  const renderContent = () => {
    // if (loading) {
    //   return (
    //     <div className="h-[300px] flex items-center justify-center">
    //       <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    //     </div>
    //   )
    // }

    if (error) {
      return (
        <div className="h-[300px] flex flex-col items-center justify-center gap-4">
          <p className="text-red-500">{error}</p>
          <Button variant="outline" onClick={fetchLoanPerformance}>
            <RefreshCw className="mr-2 h-4 w-4" /> Try again
          </Button>
        </div>
      )
    }

    if (data.length === 0) {
      return (
        <div className="h-[300px] flex flex-col items-center justify-center gap-2">
          <p className="text-muted-foreground">No loan applications yet</p>
          <p className="text-sm text-muted-foreground">Applications will appear here once created</p>
        </div>
      )
    }

    return (
      <>
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.map((item) => (
            <Card key={item.name} className="bg-muted/50">
              <CardContent className="p-4 flex flex-col items-center">
                <Badge
                  variant="outline"
                  className="mb-2"
                  style={{ backgroundColor: COLORS[item.name as keyof typeof COLORS], color: "white" }}
                >
                  {STATUS_LABELS[item.name as keyof typeof STATUS_LABELS]}
                </Badge>
                <p className="text-3xl font-bold">{item.count}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {((item.count / totalApplications) * 100).toFixed(1)}% of total
                </p>
                <div className="w-full mt-2" style={{ position: 'relative' }}>
                  <Progress 
                    value={(item.count / totalApplications) * 100}
                    className="[&>[role=progressbar]]:bg-current"
                    style={{ color: COLORS[item.name as keyof typeof COLORS] }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((entry) => (
                  <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => {
                  const item = data.find((d) => d.name === name)
                  return item && item.count > 0
                    ? [`${value.toFixed(1)}%`, STATUS_LABELS[name as keyof typeof STATUS_LABELS]]
                    : ["0%", STATUS_LABELS[name as keyof typeof STATUS_LABELS]]
                }}
              />
              <Legend formatter={(value) => STATUS_LABELS[value as keyof typeof STATUS_LABELS]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Loan Performance</CardTitle>
            <CardDescription>Distribution of loan applications</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchLoanPerformance} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>{renderContent()}</CardContent>
    </Card>
  )
}

