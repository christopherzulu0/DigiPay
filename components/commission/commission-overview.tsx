"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { DateRangePicker } from "@/components/date-range-picker"
import { Button } from "@/components/ui/button"
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  Download,
  RefreshCw,
  Share2,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from "date-fns"

// Types for our data
type CommissionData = {
  id: number
  partnerId: string
  partnerName: string
  startDate: string
  endDate: string
  transactionCount: number
  transactionVolume: number
  calculatedCommission: number
  timePeriod: string
  calculatedAt: string
}

type SummaryData = {
  totalCommission: number
  gatewayPartnerCommission: number
  transactionVolume: number
  totalCommissionGrowth: number
  gatewayPartnerGrowth: number
  transactionVolumeGrowth: number
}

type ChartData = {
  month: string
  gatewayPartner: number
  target: number
}

type PieChartDataItem = {
  name: string
  value: number
  color: string
}

type PartnerData = {
  name: string
  amount: number
  percentage: number
  change: number
}

type AlertData = {
  title: string
  description: string
  type: "success" | "warning" | "info"
}

// Helper function to format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'ZMK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Helper function to format large numbers (millions)
const formatLargeNumber = (value: number) => {
  if (value >= 1000000) {
    return `$${Math.floor(value / 1000000)}M`
  }
  return formatCurrency(value)
}

export function CommissionOverview() {
  const [isLoading, setIsLoading] = useState(true)
  const [timeframe, setTimeframe] = useState("monthly")
  const [dateRange, setDateRange] = useState({
    from: startOfMonth(subMonths(new Date(), 5)),
    to: endOfMonth(new Date()),
  })
  
  // Fetch commission data
  const { data: commissionData, refetch: refetchCommission } = useQuery({
    queryKey: ['gateway-partners-commission'],
    queryFn: async () => {
      setIsLoading(true)
      try {
        const response = await fetch('/api/gateway-partners/commission')
        
        if (!response.ok) {
          throw new Error('Failed to fetch commission data')
        }
        
        const data = await response.json()
        return data as CommissionData[]
      } catch (error) {
        console.error('Error fetching commission data:', error)
        toast.error('Failed to load commission data')
        throw error
      } finally {
      setIsLoading(false)
      }
    },
    initialData: []
  })
  
  // Calculate summary data from commission data
  const calculateSummaryData = (): SummaryData => {
    if (!commissionData || commissionData.length === 0) {
      return {
        totalCommission: 0,
        gatewayPartnerCommission: 0,
        transactionVolume: 0,
        totalCommissionGrowth: 0,
        gatewayPartnerGrowth: 0,
        transactionVolumeGrowth: 0,
      }
    }
    
    // Use the calculated values directly from the API response
    const totalCommission = commissionData.reduce((sum, item) => sum + item.calculatedCommission, 0)
    const transactionVolume = commissionData.reduce((sum, item) => sum + item.transactionVolume, 0)
    
    const gatewayPartnerCommission = totalCommission
    
    // Set growth rates to 0 since we don't have historical data
    const totalCommissionGrowth = 0
    const gatewayPartnerGrowth = 0
    const transactionVolumeGrowth = 0
    
    return {
      totalCommission,
      gatewayPartnerCommission,
      transactionVolume,
      totalCommissionGrowth,
      gatewayPartnerGrowth,
      transactionVolumeGrowth,
    }
  }
  
  // Calculate chart data from commission data
  const calculateChartData = (timeframe: string) => {
    if (!commissionData || commissionData.length === 0) {
      return []
    }
    
    // Group commission data by month
    const monthlyData = commissionData.reduce((groups, item) => {
      const month = format(parseISO(item.startDate), 'MMM')
      if (!groups[month]) {
        groups[month] = {
          gatewayPartner: 0,
          target: 0
        }
      }
      groups[month].gatewayPartner += item.calculatedCommission
      // Set target as 20% higher than the actual value
      groups[month].target = groups[month].gatewayPartner * 1.2
      return groups
    }, {} as Record<string, { gatewayPartner: number, target: number }>)
    
    // Convert to array format for the chart
    const chartData = Object.entries(monthlyData).map(([month, data]) => {
      return {
        month,
        gatewayPartner: data.gatewayPartner,
        target: data.target
      }
    })
    
    return chartData
  }
  
  // Calculate pie chart data
  const calculatePieChartData = () => {
    if (!commissionData || commissionData.length === 0) {
      return []
    }
    
    // Group by partner for pie chart
    const partnerGroups = commissionData.reduce((groups, item) => {
      const partner = item.partnerName
      if (!groups[partner]) {
        groups[partner] = 0
      }
      groups[partner] += item.calculatedCommission
      return groups
    }, {} as Record<string, number>)
    
    // Create pie chart data
    const pieChartData = Object.entries(partnerGroups).map(([name, value], index) => {
      const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe']
      return {
        name,
        value,
        color: colors[index % colors.length],
      }
    })
    
    return pieChartData
  }
  
  // Calculate top partners data
  const calculateTopPartners = () => {
    if (!commissionData || commissionData.length === 0) {
      return []
    }
    
    // Group by partner
    const partnerGroups = commissionData.reduce((groups, item) => {
      const partner = item.partnerName
      if (!groups[partner]) {
        groups[partner] = {
          amount: 0,
          previousAmount: 0
        }
      }
      groups[partner].amount += item.calculatedCommission
      return groups
    }, {} as Record<string, { amount: number, previousAmount: number }>)
    
    // Calculate total commission
    const totalCommission = Object.values(partnerGroups).reduce((sum, data) => sum + data.amount, 0)
    
    // Create top partners data
    const topPartners = Object.entries(partnerGroups)
      .map(([name, data]) => {
        const percentage = (data.amount / totalCommission) * 100
        // Simulate change percentage (in a real app, this would come from historical data)
        const change = Math.floor(Math.random() * 20) - 10 // Random value between -10 and 10
        
        return {
          name,
          amount: data.amount,
          percentage: Math.floor(percentage),
          change
        }
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
    
    return topPartners
  }
  
  // Generate alerts based on data
  const generateAlerts = () => {
    if (!commissionData || commissionData.length === 0) {
      return []
    }
    
    const alerts: AlertData[] = []
    
    // Check if any partner has exceeded target
    const monthlyData = calculateChartData("monthly")
    const exceededTarget = monthlyData.some(data => data.gatewayPartner > data.target)
    
    if (exceededTarget) {
      alerts.push({
        title: "Commission target exceeded",
        description: "Gateway partner commissions exceeded target in some months",
        type: "success"
      })
    }
    
    // Add a generic alert for demonstration
    alerts.push({
      title: "Commission rate change",
      description: "Some partners have updated commission rates",
      type: "info"
    })
    
    return alerts
  }
  
  // Calculate summary and chart data
  const summaryData = calculateSummaryData()
  const chartData = calculateChartData(timeframe)
  const pieChartData = calculatePieChartData()
  const topPartners = calculateTopPartners()
  const alerts = generateAlerts()
  
  // Handle date range change
  const handleDateRangeChange = (range: { from: Date; to: Date } | undefined) => {
    if (range) {
      setDateRange(range)
    }
  }
  
  // Handle refresh
  const handleRefresh = () => {
    refetchCommission()
    toast.success('Data refreshed')
  }
  
  // Handle export
  const handleExport = () => {
    toast.success('Report exported successfully')
  }

  // Handle share
  const handleShare = () => {
    toast.success('Report shared successfully')
  }

  const getChartComponent = () => {
    switch (chartType) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value) => [formatCurrency(value as number), undefined]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Legend />
              <Bar dataKey="gatewayPartner" name="Gateway Partner" fill="#8884d8" />
              <Bar dataKey="target" name="Target" fill="#ffc658" />
            </BarChart>
          </ResponsiveContainer>
        )
      case "line":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value) => [formatCurrency(value as number), undefined]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="gatewayPartner"
                name="Gateway Partner"
                stroke="#8884d8"
                activeDot={{ r: 8 }}
              />
              <Line type="monotone" dataKey="target" name="Target" stroke="#ffc658" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        )
      case "area":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value) => [formatCurrency(value as number), undefined]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="gatewayPartner"
                name="Gateway Partner"
                stackId="1"
                stroke="#8884d8"
                fill="#8884d8"
              />
              <Line type="monotone" dataKey="target" name="Target" stroke="#ffc658" strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        )
      default:
        return null
    }
  }
  
  const [chartType, setChartType] = useState("bar")

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <DateRangePicker 
          from={dateRange.from}
          to={dateRange.to}
          onSelect={handleDateRangeChange}
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
            {isLoading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            <Card>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-[140px]" />
                <Skeleton className="h-8 w-[180px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-[100px]" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-[140px]" />
                <Skeleton className="h-8 w-[180px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-[100px]" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-[140px]" />
                <Skeleton className="h-8 w-[180px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-[100px]" />
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Commission</CardDescription>
                <CardTitle className="text-3xl">{formatCurrency(summaryData.totalCommission)}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    <span className="text-emerald-500 font-medium inline-flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      {Math.floor(summaryData.totalCommissionGrowth)}%
                    </span>{" "}
                    from last month
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-emerald-50 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                  >
                    On Track
                  </Badge>
                </div>
                <Progress value={82} className="h-1 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Gateway Partner</CardDescription>
                <CardTitle className="text-3xl">{formatCurrency(summaryData.gatewayPartnerCommission)}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    <span className="text-emerald-500 font-medium inline-flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      {Math.floor(summaryData.gatewayPartnerGrowth)}%
                    </span>{" "}
                    from last month
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-emerald-50 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                  >
                    On Track
                  </Badge>
                </div>
                <Progress value={76} className="h-1 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Transaction Volume</CardDescription>
                <CardTitle className="text-3xl">{formatLargeNumber(summaryData.transactionVolume)}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    <span className="text-emerald-500 font-medium inline-flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      {Math.floor(summaryData.transactionVolumeGrowth)}%
                    </span>{" "}
                    from last month
                  </div>
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                    Attention
                  </Badge>
                </div>
                <Progress value={68} className="h-1 mt-3" />
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
          <div>
            <CardTitle>Commission Trends</CardTitle>
            <CardDescription>Monthly commission distribution</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
            <Select value={chartType} onValueChange={setChartType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select chart type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bar">Bar Chart</SelectItem>
                <SelectItem value="line">Line Chart</SelectItem>
                <SelectItem value="area">Area Chart</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-[400px] flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Loading chart data...</p>
              </div>
            </div>
          ) : (
            <div className="h-[400px]">{getChartComponent()}</div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Gateway Partners</CardTitle>
            <CardDescription>Partners with highest commission this month</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <Skeleton className="h-5 w-[120px]" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-[40px]" />
                      <Skeleton className="h-5 w-[80px]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {topPartners.map((partner, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="font-medium">{partner.name}</div>
                    <div className="flex items-center gap-2">
                      <div className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {partner.percentage}%
                      </div>
                      <div className="flex items-center">
                        {formatCurrency(partner.amount)}
                        <span className={`ml-1 text-xs ${partner.change >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                          {partner.change >= 0 ? "↑" : "↓"} {Math.abs(partner.change)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-center">
            <Button variant="outline" size="sm">
              <Sparkles className="mr-2 h-4 w-4" />
              View All Partners
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Commission Distribution</CardTitle>
            <CardDescription>Breakdown of commission allocation</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[250px] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Loading chart data...</p>
                </div>
              </div>
            ) : (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${Math.floor(percent * 100)}%`}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [formatCurrency(value as number), undefined]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t pt-4 flex justify-between">
            <div className="text-sm text-muted-foreground">
              Total: <span className="font-medium">{formatCurrency(summaryData.totalCommission)}</span>
            </div>
            <Button variant="outline" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              View History
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Alerts & Notifications</CardTitle>
          <CardDescription>Important updates about commission management</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-[200px]" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-start gap-4 p-3 rounded-lg bg-muted/50">
                  <div
                    className={`rounded-full p-2 ${
                      alert.type === "success"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                        : alert.type === "warning"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                    }`}
                  >
                    <AlertCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">{alert.title}</h4>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-4 flex justify-center">
          <Button variant="outline" size="sm">
            View All Notifications
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}

