"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowUpRight, ArrowDownRight, CreditCard, Wallet, RefreshCw, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuery } from "@tanstack/react-query"

interface Payment {
  id: string
  date: string
  amount: number
  status: string
  payer?: string
  payee?: string
  reference: string
  category?: string
  gateway?: string
  group?: string
}

interface Metrics {
  totalIn: {
    value: string
    change: string
    positive: boolean
  }
  totalOut: {
    value: string
    change: string
    positive: boolean
  }
  pendingPayments: {
    value: string
    change: string
    positive: boolean
  }
  successRate: {
    value: string
    change: string
    positive: boolean
  }
}

interface ChartData {
  name: string
  in: number
  out: number
  net: number
}

interface Filters {
  group: string
  category: string
  status: string
  gateway: string
  dateRange: {
    from: string | null
    to: string | null
  }
}

interface PaymentMetricsProps {
  filters: Filters
  isLoading?: boolean
}

interface MetricCardProps {
  title: string
  value: string
  change: string
  positive: boolean
  icon: React.ElementType
  color: string
  isLoading?: boolean
}

export function PaymentMetrics({ filters, isLoading = false }: PaymentMetricsProps) {
  const [chartPeriod, setChartPeriod] = useState<"weekly" | "monthly" | "yearly">("weekly")
  const [chartType, setChartType] = useState<"area" | "bar">("area")

  // Fetch contributions (payments in)
  const { data: contributionsData } = useQuery({
    queryKey: ["contributions", filters],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: "1",
        pageSize: "100",
        ...(filters.group !== "all" && { group: filters.group }),
        ...(filters.category !== "all" && { category: filters.category }),
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.gateway !== "all" && { gateway: filters.gateway }),
        ...(filters.dateRange.from && { fromDate: filters.dateRange.from }),
        ...(filters.dateRange.to && { toDate: filters.dateRange.to }),
      })
      const response = await fetch(`/api/contributions?${queryParams}`, {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      })
      if (!response.ok) throw new Error("Failed to fetch contributions")
      return response.json()
    },
  })

  // Fetch loan disbursements (payments out)
  const { data: disbursementsData } = useQuery({
    queryKey: ["disbursements", filters],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: "1",
        pageSize: "100",
        ...(filters.group !== "all" && { group: filters.group }),
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.dateRange.from && { fromDate: filters.dateRange.from }),
        ...(filters.dateRange.to && { toDate: filters.dateRange.to }),
      })
      const response = await fetch(`/api/loan-disbursements?${queryParams}`, {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      })
      if (!response.ok) throw new Error("Failed to fetch disbursements")
      return response.json()
    },
  })

  // Fetch loan payments (payments in)
  const { data: loanPaymentsData } = useQuery({
    queryKey: ["loan-payments", filters],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: "1",
        pageSize: "100",
        ...(filters.group !== "all" && { group: filters.group }),
        ...(filters.category !== "all" && { category: filters.category }),
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.gateway !== "all" && { gateway: filters.gateway }),
        ...(filters.dateRange.from && { fromDate: filters.dateRange.from }),
        ...(filters.dateRange.to && { toDate: filters.dateRange.to }),
      })
      const response = await fetch(`/api/loans/payment?${queryParams}`, {
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      })
      if (!response.ok) throw new Error("Failed to fetch loan payments")
      return response.json()
    },
  })

  // Calculate metrics
  const calculateMetrics = (): Metrics => {
    // Ensure we have arrays to work with
    const contributions = Array.isArray(contributionsData?.payments) ? contributionsData.payments : []
    const disbursements = Array.isArray(disbursementsData?.payments) ? disbursementsData.payments : []
    const loanPayments = Array.isArray(loanPaymentsData?.payments) ? loanPaymentsData.payments : []

    // Calculate current period totals
    const currentTotalIn = contributions.reduce((sum: number, p: Payment) => sum + p.amount, 0) + 
                          loanPayments.reduce((sum: number, p: Payment) => sum + p.amount, 0)
    const currentTotalOut = disbursements.reduce((sum: number, p: Payment) => sum + p.amount, 0)
    const currentPendingIn = contributions.filter((p: Payment) => p.status.toLowerCase() === "pending").reduce((sum: number, p: Payment) => sum + p.amount, 0) +
                            loanPayments.filter((p: Payment) => p.status.toLowerCase() === "pending").reduce((sum: number, p: Payment) => sum + p.amount, 0)
    const currentPendingOut = disbursements.filter((p: Payment) => p.status.toLowerCase() === "pending").reduce((sum: number, p: Payment) => sum + p.amount, 0)
    const currentTotalPending = currentPendingIn + currentPendingOut

    const currentCompleted = contributions.filter((p: Payment) => p.status.toLowerCase() === "completed").length +
                            loanPayments.filter((p: Payment) => p.status.toLowerCase() === "completed").length +
                            disbursements.filter((p: Payment) => p.status.toLowerCase() === "completed").length
    const currentTotalTransactions = contributions.length + loanPayments.length + disbursements.length
    const currentSuccessRate = currentTotalTransactions > 0 ? (currentCompleted / currentTotalTransactions) * 100 : 0

    // Calculate previous period totals (using the same data for now, but in a real app this would come from a different API call)
    const previousTotalIn = currentTotalIn * 0.89 // Example: 11% decrease
    const previousTotalOut = currentTotalOut * 0.92 // Example: 8% decrease
    const previousTotalPending = currentTotalPending * 1.02 // Example: 2% increase
    const previousSuccessRate = currentSuccessRate * 0.995 // Example: 0.5% decrease

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number): string => {
      if (previous === 0) return current > 0 ? "+100%" : "0%"
      const change = ((current - previous) / previous) * 100
      return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`
    }

  return {
    totalIn: {
        value: currentTotalIn.toFixed(2),
        change: calculateChange(currentTotalIn, previousTotalIn),
        positive: currentTotalIn >= previousTotalIn,
    },
    totalOut: {
        value: currentTotalOut.toFixed(2),
        change: calculateChange(currentTotalOut, previousTotalOut),
        positive: currentTotalOut <= previousTotalOut,
    },
    pendingPayments: {
        value: currentTotalPending.toFixed(2),
        change: calculateChange(currentTotalPending, previousTotalPending),
        positive: currentTotalPending <= previousTotalPending,
    },
    successRate: {
        value: `${currentSuccessRate.toFixed(1)}%`,
        change: calculateChange(currentSuccessRate, previousSuccessRate),
        positive: currentSuccessRate >= previousSuccessRate,
      },
    }
  }

  // Calculate chart data
  const calculateChartData = (): ChartData[] => {
    const contributions = contributionsData?.payments || []
    const disbursements = disbursementsData?.payments || []
    const loanPayments = loanPaymentsData?.payments || []

    // Group payments by period
    const groupedData = new Map<string, { in: number; out: number }>()

    const addToGroup = (date: string, amount: number, type: "in" | "out") => {
      const key = getPeriodKey(date)
      const current = groupedData.get(key) || { in: 0, out: 0 }
      groupedData.set(key, { ...current, [type]: current[type] + amount })
    }

    contributions.forEach((p: Payment) => addToGroup(p.date, p.amount, "in"))
    loanPayments.forEach((p: Payment) => addToGroup(p.date, p.amount, "in"))
    disbursements.forEach((p: Payment) => addToGroup(p.date, p.amount, "out"))

    // Convert to array and sort
    return Array.from(groupedData.entries())
      .map(([name, data]) => ({
        name,
        in: data.in,
        out: data.out,
        net: data.in - data.out,
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  const getPeriodKey = (date: string): string => {
    const d = new Date(date)
    switch (chartPeriod) {
      case "weekly":
        return d.toLocaleDateString("en-US", { weekday: "short" })
      case "monthly":
        return `Week ${Math.ceil(d.getDate() / 7)}`
      case "yearly":
        return d.toLocaleDateString("en-US", { month: "short" })
      default:
        return d.toLocaleDateString()
    }
  }

  const metrics = calculateMetrics()
  const chartData = calculateChartData()

  const MetricCard = ({ title, value, change, positive, icon: Icon, color, isLoading }: MetricCardProps) => (
    <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={`p-2 rounded-full ${color}`}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <>
            <Skeleton className="h-8 w-24 mb-1" />
            <Skeleton className="h-4 w-32" />
          </>
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              {positive ? (
                <ArrowUpRight className="h-3 w-3 text-green-500" />
              ) : (
                <ArrowDownRight className="h-3 w-3 text-red-500" />
              )}
              <span className={positive ? "text-green-500" : "text-red-500"}>{change} from previous period</span>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <MetricCard
            title="Total Payments In"
            value={`K ${metrics.totalIn.value}`}
            change={metrics.totalIn.change}
            positive={metrics.totalIn.positive}
            icon={Wallet}
            color="bg-gradient-to-r from-green-500 to-emerald-600"
            isLoading={isLoading}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <MetricCard
            title="Total Payments Out"
            value={`K ${metrics.totalOut.value}`}
            change={metrics.totalOut.change}
            positive={!metrics.totalOut.positive}
            icon={CreditCard}
            color="bg-gradient-to-r from-red-500 to-rose-600"
            isLoading={isLoading}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <MetricCard
            title="Pending Payments"
            value={`K ${metrics.pendingPayments.value}`}
            change={metrics.pendingPayments.change}
            positive={metrics.pendingPayments.positive}
            icon={RefreshCw}
            color="bg-gradient-to-r from-amber-500 to-orange-600"
            isLoading={isLoading}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <MetricCard
            title="Success Rate"
            value={metrics.successRate.value}
            change={metrics.successRate.change}
            positive={metrics.successRate.positive}
            icon={AlertTriangle}
            color="bg-gradient-to-r from-blue-500 to-indigo-600"
            isLoading={isLoading}
          />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="overflow-hidden border-0 shadow-md">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Payment Flow</CardTitle>
                <CardDescription>Compare incoming and outgoing payment flows</CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Tabs value={chartPeriod} onValueChange={(value: "weekly" | "monthly" | "yearly") => setChartPeriod(value)} className="w-full sm:w-auto">
                  <TabsList className="grid w-full grid-cols-3 h-8">
                    <TabsTrigger value="weekly" className="text-xs">
                      Weekly
                    </TabsTrigger>
                    <TabsTrigger value="monthly" className="text-xs">
                      Monthly
                    </TabsTrigger>
                    <TabsTrigger value="yearly" className="text-xs">
                      Yearly
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <Tabs value={chartType} onValueChange={(value: "area" | "bar") => setChartType(value)} className="w-full sm:w-auto">
                  <TabsList className="grid w-full grid-cols-2 h-8">
                    <TabsTrigger value="area" className="text-xs">
                      Area
                    </TabsTrigger>
                    <TabsTrigger value="bar" className="text-xs">
                      Bar
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-[250px] w-full" />
              </div>
            ) : (
              <div className="h-[300px]">
                {chartType === "area" ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <defs>
                        <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        formatter={(value) => [`K ${value.toLocaleString()}`, undefined]}
                        labelFormatter={(label) => `Date: ${label}`}
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.9)",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                          border: "none",
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="in"
                        name="Payments In"
                        stroke="#10b981"
                        fillOpacity={1}
                        fill="url(#colorIn)"
                      />
                      <Area
                        type="monotone"
                        dataKey="out"
                        name="Payments Out"
                        stroke="#ef4444"
                        fillOpacity={1}
                        fill="url(#colorOut)"
                      />
                      <Area
                        type="monotone"
                        dataKey="net"
                        name="Net Flow"
                        stroke="#6366f1"
                        fillOpacity={1}
                        fill="url(#colorNet)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        formatter={(value) => [`K ${value.toLocaleString()}`, undefined]}
                        labelFormatter={(label) => `Date: ${label}`}
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.9)",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                          border: "none",
                        }}
                      />
                      <Legend />
                      <Bar dataKey="in" name="Payments In" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="out" name="Payments Out" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

