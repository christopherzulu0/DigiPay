"use client"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DateRangePicker } from "@/components/date-range-picker"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, FileSpreadsheet, Filter, Printer, RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"
import { format, subMonths, startOfMonth, endOfMonth, parseISO, eachMonthOfInterval } from "date-fns"
import { useQuery } from "@tanstack/react-query"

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
}

type PieChartDataItem = {
  name: string
  value: number
  fill: string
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

export function CommissionReports() {
  // State for date range
  const [dateRange, setDateRange] = useState({
    from: startOfMonth(subMonths(new Date(), 5)),
    to: endOfMonth(new Date()),
  })
  
  // State for loading
  const [isLoading, setIsLoading] = useState(false)
  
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
  const calculateChartData = () => {
    if (!commissionData || commissionData.length === 0) {
      return {
        pieChartData: [],
        barChartData: [],
      }
    }
    
    // Use the calculated values directly from the API response
    const totalCommission = commissionData.reduce((sum, item) => sum + item.calculatedCommission, 0)
    const transactionVolume = commissionData.reduce((sum, item) => sum + item.transactionVolume, 0)
    
    const gatewayPartnerCommission = totalCommission
    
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
        fill: colors[index % colors.length],
      }
    })
    
    // Create bar chart data (monthly breakdown)
    // Group commission data by month
    const monthlyData = commissionData.reduce((groups, item) => {
      const month = format(parseISO(item.startDate), 'MMM')
      if (!groups[month]) {
        groups[month] = {
          gatewayPartner: 0
        }
      }
      groups[month].gatewayPartner += item.calculatedCommission
      return groups
    }, {} as Record<string, { gatewayPartner: number }>)
    
    // Convert to array format for the chart
    const barChartData = Object.entries(monthlyData).map(([month, data]) => {
      return {
        month,
        gatewayPartner: data.gatewayPartner
      }
    })
    
    return {
      pieChartData,
      barChartData,
    }
  }
  
  // Calculate summary and chart data
  const summaryData = calculateSummaryData()
  const chartData = calculateChartData()
  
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
  
  // Handle print
  const handlePrint = () => {
    window.print()
  }
  
  // Handle export
  const handleExport = () => {
    // In a real app, this would generate and download a CSV/Excel file
    toast.success('Report exported successfully')
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="w-full sm:w-auto">
          <DateRangePicker 
            from={dateRange.from}
            to={dateRange.to}
            onSelect={handleDateRangeChange}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handlePrint}
          >
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExport}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="summary">
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Reports</TabsTrigger>
          <TabsTrigger value="gateway">Gateway Partner</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="space-y-6 mt-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Commission YTD</CardDescription>
                <CardTitle className="text-3xl">
                  {isLoading ? (
                    <div className="h-9 w-32 bg-muted animate-pulse rounded"></div>
                  ) : (
                    formatCurrency(summaryData.totalCommission)
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  {isLoading ? (
                    <div className="h-4 w-24 bg-muted animate-pulse rounded"></div>
                  ) : (
                    <>
                      <span className={`font-medium ${summaryData.totalCommissionGrowth >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {summaryData.totalCommissionGrowth >= 0 ? '↑' : '↓'} {Math.abs(Math.floor(summaryData.totalCommissionGrowth))}%
                      </span> from last year
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Gateway Partner YTD</CardDescription>
                <CardTitle className="text-3xl">
                  {isLoading ? (
                    <div className="h-9 w-32 bg-muted animate-pulse rounded"></div>
                  ) : (
                    formatCurrency(summaryData.gatewayPartnerCommission)
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  {isLoading ? (
                    <div className="h-4 w-24 bg-muted animate-pulse rounded"></div>
                  ) : (
                    <>
                      <span className={`font-medium ${summaryData.gatewayPartnerGrowth >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {summaryData.gatewayPartnerGrowth >= 0 ? '↑' : '↓'} {Math.abs(Math.floor(summaryData.gatewayPartnerGrowth))}%
                      </span> from last year
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Transaction Volume YTD</CardDescription>
                <CardTitle className="text-3xl">
                  {isLoading ? (
                    <div className="h-9 w-32 bg-muted animate-pulse rounded"></div>
                  ) : (
                    formatLargeNumber(summaryData.transactionVolume)
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  {isLoading ? (
                    <div className="h-4 w-24 bg-muted animate-pulse rounded"></div>
                  ) : (
                    <>
                      <span className={`font-medium ${summaryData.transactionVolumeGrowth >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {summaryData.transactionVolumeGrowth >= 0 ? '↑' : '↓'} {Math.abs(Math.floor(summaryData.transactionVolumeGrowth))}%
                      </span> from last year
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Commission Distribution</CardTitle>
                <CardDescription>Distribution between gateway partners</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : chartData.pieChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                          data={chartData.pieChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                          label={({ name, percent }) => `${name}: ${Math.floor(percent * 100)}%`}
                      >
                          {chartData.pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                        <Tooltip formatter={(value) => [formatCurrency(value as number), undefined]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Commission Trend</CardTitle>
                <CardDescription>Monthly commission breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {isLoading ? (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : chartData.barChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.barChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip
                          formatter={(value) => [formatCurrency(value as number), undefined]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Bar dataKey="gatewayPartner" name="Gateway Partner" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="monthly" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Commission Reports</CardTitle>
              <CardDescription>View and download monthly commission reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input type="search" placeholder="Search reports..." className="w-full pl-8" />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
                <div>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Reports</SelectItem>
                      <SelectItem value="finalized">Finalized</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Gateway Partner</TableHead>
                    <TableHead>Total Commission</TableHead>
                    <TableHead>Transaction Volume</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : commissionData.length > 0 ? (
                    commissionData.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {format(parseISO(item.startDate), 'MMM yyyy')}
                        </TableCell>
                        <TableCell>{item.partnerName}</TableCell>
                        <TableCell>{formatCurrency(item.calculatedCommission)}</TableCell>
                        <TableCell>{formatLargeNumber(item.transactionVolume)}</TableCell>
                      <TableCell>
                          <span className="px-2 py-1 rounded-full text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                            Finalized
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <FileSpreadsheet className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </TableCell>
                    </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        No commission data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gateway" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Gateway Partner Commission Reports</CardTitle>
              <CardDescription>Detailed reports for gateway partner commissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[220px]">
                      <SelectValue placeholder="Select partner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Partners</SelectItem>
                      {commissionData.map((item) => (
                        <SelectItem key={item.partnerId} value={item.partnerId}>
                          {item.partnerName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                </div>

                <div className="h-[400px]">
                  {isLoading ? (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : chartData.barChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData.barChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip
                          formatter={(value) => [formatCurrency(value as number), undefined]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Bar dataKey="gatewayPartner" name="Gateway Partner Commission" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                      No data available
                </div>
                  )}
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Total Commission YTD</CardDescription>
                      <CardTitle className="text-2xl">
                        {isLoading ? (
                          <div className="h-8 w-32 bg-muted animate-pulse rounded"></div>
                        ) : (
                          formatCurrency(summaryData.gatewayPartnerCommission)
                        )}
                      </CardTitle>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Average Monthly</CardDescription>
                      <CardTitle className="text-2xl">
                        {isLoading ? (
                          <div className="h-8 w-32 bg-muted animate-pulse rounded"></div>
                        ) : (
                          formatCurrency(summaryData.gatewayPartnerCommission / 12)
                        )}
                      </CardTitle>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Growth Rate</CardDescription>
                      <CardTitle className="text-2xl">
                        {isLoading ? (
                          <div className="h-8 w-32 bg-muted animate-pulse rounded"></div>
                        ) : (
                          <span className={summaryData.gatewayPartnerGrowth >= 0 ? 'text-emerald-500' : 'text-red-500'}>
                            {summaryData.gatewayPartnerGrowth >= 0 ? '+' : ''}{Math.floor(summaryData.gatewayPartnerGrowth)}%
                          </span>
                        )}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

