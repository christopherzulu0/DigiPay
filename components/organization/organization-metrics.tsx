"use client"

import { useState, useEffect } from "react"
import {
  DollarSign,
  Users,
  CreditCard,
  TrendingUp,
  Building2,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { formatCurrency } from "@/lib/utils"

interface Metric {
  title: string
  value: string | number
  icon: any
  change: string
  description: string
  iconColor: string
  iconBg: string
  trend: "up" | "down"
  percentage: string
  key: string
}

const metricConfigs: Omit<Metric, "value" | "change" | "trend" | "percentage">[] = [
  {
    title: "Total Groups",
    icon: Building2,
    description: "Active groups across platform",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-100 dark:bg-blue-900/30",
    key: "totalGroups",
  },
  {
    title: "Total Members",
    icon: Users,
    description: "Members across all groups",
    iconColor: "text-green-500",
    iconBg: "bg-green-100 dark:bg-green-900/30",
    key: "totalMembers",
  },
  {
    title: "Total Contributions",
    icon: DollarSign,
    description: "Contributions this quarter",
    iconColor: "text-purple-500",
    iconBg: "bg-purple-100 dark:bg-purple-900/30",
    key: "totalContributions",
  },
  {
    title: "Active Loans",
    icon: CreditCard,
    description: "Loans currently active",
    iconColor: "text-orange-500",
    iconBg: "bg-orange-100 dark:bg-orange-900/30",
    key: "activeLoans",
  },
  {
    title: "Avg. Group Size",
    icon: Users,
    description: "Average members per group",
    iconColor: "text-green-500",
    iconBg: "bg-green-100 dark:bg-green-900/30",
    key: "avgGroupSize",
  },
  {
    title: "Repayment Rate",
    icon: TrendingUp,
    description: "Loan repayment success",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-100 dark:bg-blue-900/30",
    key: "repaymentRate",
  },
  {
    title: "New Groups MTD",
    icon: Building2,
    description: "Groups created this month",
    iconColor: "text-purple-500",
    iconBg: "bg-purple-100 dark:bg-purple-900/30",
    key: "newGroupsMTD",
  },
  {
    title: "Avg. Contribution",
    icon: ArrowUpRight,
    description: "Per member monthly average",
    iconColor: "text-orange-500",
    iconBg: "bg-orange-100 dark:bg-orange-900/30",
    key: "avgContribution",
  },
]

export function OrganizationMetrics() {
  const { toast } = useToast()
  const [timeframe, setTimeframe] = useState("monthly")
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState<Metric[]>([])
  const itemsPerPage = 4

  const fetchMetrics = async () => {
    try {
      setLoading(true)
      console.log('Fetching metrics with timeframe:', timeframe)
      const response = await fetch(`/api/organization/metrics?timeframe=${timeframe}`)
      const data = await response.json()

      if (!response.ok) {
        console.error('Error response:', {
          status: response.status,
          statusText: response.statusText,
          data: data
        })
        
        if (response.status === 401) {
          toast({
            title: "Authentication Error",
            description: "Please sign in to view organization metrics",
            variant: "destructive",
          })
          return
        }
        
        throw new Error(data.error || data.details || `Failed to fetch metrics: ${response.statusText}`)
      }

      if (!data) {
        throw new Error('No data received from the server')
      }

      console.log('Raw API response:', data)

      // Transform the data into the expected format
      const transformedMetrics = metricConfigs.map(config => {
        const currentValue = data[config.key] ?? 0
        const previousValue = data[`previous${config.key.charAt(0).toUpperCase() + config.key.slice(1)}`] ?? 0
        
        console.log(`Processing metric ${config.key}:`, {
          currentValue,
          previousValue,
          type: typeof currentValue
        })

        const change = currentValue - previousValue
        const percentage = previousValue ? ((change / previousValue) * 100).toFixed(1) : "0"
        const trend: "up" | "down" = change >= 0 ? "up" : "down"

        let formattedValue = currentValue
        if (config.key === "totalContributions" || config.key === "avgContribution") {
          formattedValue = formatCurrency(currentValue)
        } else if (config.key === "repaymentRate") {
          const rate = Number(currentValue)
          formattedValue = `${rate > 100 ? 100 : rate}%`
        }

        let formattedChange = change.toString()
        if (config.key === "totalContributions" || config.key === "avgContribution") {
          formattedChange = formatCurrency(change)
        } else if (config.key === "repaymentRate") {
          const rateChange = Number(change)
          formattedChange = `${rateChange > 100 ? 100 : rateChange}%`
        }

        const metric = {
          ...config,
          value: formattedValue,
          change: formattedChange,
          trend,
          percentage: `${Math.abs(Number(percentage))}%`,
        }

        console.log(`Transformed metric for ${config.key}:`, metric)
        return metric
      })

      console.log('Final transformed metrics:', transformedMetrics)
      setMetrics(transformedMetrics)
    } catch (error) {
      console.error('Error fetching metrics:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch organization metrics",
        variant: "destructive",
      })
      setMetrics([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [timeframe])

  const totalPages = Math.ceil(metrics.length / itemsPerPage)
  const visibleMetrics = metrics.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)

  const nextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages)
  }

  const prevPage = () => {
    setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)
  }

  return (
    <div className="w-full py-6 px-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Key Metrics</h2>
        <div className="flex items-center gap-2">
          <Tabs value={timeframe} onValueChange={setTimeframe} className="hidden sm:block">
            <TabsList className="h-8">
              <TabsTrigger value="weekly" className="text-xs px-3">
                Weekly
              </TabsTrigger>
              <TabsTrigger value="monthly" className="text-xs px-3">
                Monthly
              </TabsTrigger>
              <TabsTrigger value="quarterly" className="text-xs px-3">
                Quarterly
              </TabsTrigger>
              <TabsTrigger value="yearly" className="text-xs px-3">
                Yearly
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={prevPage}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground">
              {currentPage + 1}/{totalPages}
            </span>
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={nextPage}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          // Loading skeleton
          Array.from({ length: itemsPerPage }).map((_, index) => (
            <Card key={index} className="p-4 border shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-lg">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
                <div className="h-3 w-12 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
              </div>
              <div className="h-4 w-24 bg-gray-100 dark:bg-gray-800 rounded mb-1 animate-pulse" />
              <div className="h-8 w-16 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
            </Card>
          ))
        ) : (
          visibleMetrics.map((metric, index) => (
            <Card key={index} className="p-4 border shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className={`${metric.iconBg} ${metric.iconColor} p-2 rounded-lg`}>
                  <metric.icon className="w-5 h-5" />
                </div>
                <div className="flex items-center">
                  <ArrowUpRight
                    className={`h-3.5 w-3.5 ${metric.trend === "up" ? "text-green-500" : "text-red-500"} mr-1`}
                  />
                  <span className={`text-xs font-medium ${metric.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                    {metric.percentage}
                  </span>
                </div>
              </div>
              <h3 className="text-sm text-muted-foreground mb-1">{metric.title}</h3>
              <p className="text-2xl font-bold mb-1">{metric.value}</p>
              <p className="text-xs text-muted-foreground">{metric.description}</p>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}