"use client"

import { DollarSign, Users, CreditCard, TrendingUp, Building2, ArrowUpRight } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"

interface CooperativeMetrics {
  totalGroups: number
  totalMembers: number
  totalContributions: number
  activeLoans: number
  avgGroupSize: number
  repaymentRate: number
  newGroupsMTD: number
  avgContribution: number
}

async function fetchCooperativeMetrics(): Promise<CooperativeMetrics> {
  const response = await fetch('/api/cooperatives/metrics')
  if (!response.ok) {
    throw new Error('Failed to fetch cooperative metrics')
  }
  return response.json()
}

export function MetricsCarousel() {
  const { data: metrics, isLoading, error } = useQuery({
    queryKey: ['cooperativeMetrics'],
    queryFn: fetchCooperativeMetrics,
  })

  if (isLoading) {
    return (
      <div className="w-full py-4 px-1 sm:px-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-5 lg:p-6 w-full animate-pulse"
            >
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full py-4 px-1 sm:px-2">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400">Failed to load metrics. Please try again later.</p>
        </div>
      </div>
    )
  }

  const metricsData = [
    {
      title: "Total Groups",
      value: metrics?.totalGroups.toString() || "0",
      icon: Building2,
      change: "+" + (metrics?.newGroupsMTD || 0),
      description: "Active groups across platform",
      iconColor: "text-blue-500",
      iconBg: "bg-blue-100",
    },
    {
      title: "Total Members",
      value: metrics?.totalMembers.toString() || "0",
      icon: Users,
      change: "+" + (metrics?.avgGroupSize || 0),
      description: "Members across all groups",
      iconColor: "text-green-500",
      iconBg: "bg-green-100",
    },
    {
      title: "Total Contributions",
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(metrics?.totalContributions || 0),
      icon: DollarSign,
      change: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(metrics?.avgContribution || 0),
      description: "Contributions this quarter",
      iconColor: "text-purple-500",
      iconBg: "bg-purple-100",
    },
    {
      title: "Active Loans",
      value: metrics?.activeLoans.toString() || "0",
      icon: CreditCard,
      change: metrics?.repaymentRate ? `${metrics.repaymentRate}%` : "0%",
      description: "Loans currently active",
      iconColor: "text-orange-500",
      iconBg: "bg-orange-100",
    },
    {
      title: "Avg. Group Size",
      value: metrics?.avgGroupSize.toString() || "0",
      icon: Users,
      change: "+" + (metrics?.avgGroupSize || 0),
      description: "Average members per group",
      iconColor: "text-green-500",
      iconBg: "bg-green-100",
    },
    {
      title: "Repayment Rate",
      value: metrics?.repaymentRate ? `${metrics.repaymentRate}%` : "0%",
      icon: TrendingUp,
      change: metrics?.repaymentRate ? `+${metrics.repaymentRate}%` : "0%",
      description: "Loan repayment success",
      iconColor: "text-blue-500",
      iconBg: "bg-blue-100",
    },
    {
      title: "New Groups MTD",
      value: metrics?.newGroupsMTD.toString() || "0",
      icon: Building2,
      change: "+" + (metrics?.newGroupsMTD || 0),
      description: "Groups created this month",
      iconColor: "text-purple-500",
      iconBg: "bg-purple-100",
    },
    {
      title: "Avg. Contribution",
      value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ZMK' }).format(metrics?.avgContribution || 0),
      icon: ArrowUpRight,
      change: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ZMK' }).format(metrics?.avgContribution || 0),
      description: "Per member monthly average",
      iconColor: "text-orange-500",
      iconBg: "bg-orange-100",
    },
  ]

  return (
    <div className="w-full py-4 px-1 sm:px-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metricsData.map((metric, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-5 lg:p-6 w-full"
          >
            <div className="flex justify-between items-start mb-3 sm:mb-4">
              <div className={`${metric.iconBg} ${metric.iconColor} p-1.5 sm:p-2 rounded-lg`}>
                <metric.icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-green-500">{metric.change}</span>
            </div>
            <h3 className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-0.5 sm:mb-1">{metric.title}</h3>
            <p className="text-lg sm:text-xl lg:text-2xl font-semibold mb-0.5 sm:mb-1 text-gray-900 dark:text-white">
              {metric.value}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{metric.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

