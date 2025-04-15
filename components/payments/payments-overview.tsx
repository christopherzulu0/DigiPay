"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { PaymentGateways } from "@/components/payments/payment-gateways"
import { PaymentsIn } from "@/components/payments/payments-in"
import { PaymentsOut } from "@/components/payments/payments-out"
import { PaymentMetrics } from "@/components/payments/payment-metrics"
import { PaymentFilters } from "@/components/payments/payment-filters"
import { RecentActivity } from "@/components/payments/recent-activity"
import { Button } from "@/components/ui/button"
import { PlusCircle, DownloadCloud, RefreshCw } from "lucide-react"

export function PaymentsOverview() {
  const [activeTab, setActiveTab] = useState("overview")
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState({
    dateRange: { from: null, to: null },
    group: "all",
    category: "all",
    status: "all",
    gateway: "all",
    currency: "NGN",
  })

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters })
  }

  const refreshData = () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
    }, 1200)
  }

  useEffect(() => {
    // Simulate initial data loading
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-2/3">
          <PaymentMetrics filters={filters} isLoading={isLoading} />
        </div>
        <div className="w-full lg:w-1/3 space-y-6">
          {/* <PaymentSummary filters={filters} isLoading={isLoading} /> */}
          <RecentActivity isLoading={isLoading} />
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
        <div className="flex flex-col sm:flex-row gap-2">
          <Button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Payment
          </Button>
          <Button variant="outline">
            <DownloadCloud className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={refreshData}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          {isLoading ? "Refreshing..." : "Refresh Data"}
        </Button>
      </div>

      <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
        <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 pb-2 border-b">
            <TabsList className="mb-4 sm:mb-0 bg-gray-100 dark:bg-gray-800 p-1">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="in"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm"
              >
                Payments In
              </TabsTrigger>
              <TabsTrigger
                value="out"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm"
              >
                Payments Out
              </TabsTrigger>
              {/* <TabsTrigger
                value="gateways"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm"
              >
                Payment Gateways
              </TabsTrigger> */}
              
            </TabsList>

            <PaymentFilters filters={filters} onFilterChange={handleFilterChange} activeTab={activeTab} />
          </div>

          <TabsContent value="overview" className="p-6 pt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="grid gap-6 md:grid-cols-2"
            >
              <PaymentsIn
                filters={filters}
                isPreview={true}
                onFilterChange={handleFilterChange}
                isLoading={isLoading}
              />
              <PaymentsOut
                filters={filters}
                isPreview={true}
                onFilterChange={handleFilterChange}
                isLoading={isLoading}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="in" className="p-6 pt-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <PaymentsIn
                filters={filters}
                isPreview={false}
                onFilterChange={handleFilterChange}
                isLoading={isLoading}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="out" className="p-6 pt-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <PaymentsOut
                filters={filters}
                isPreview={false}
                onFilterChange={handleFilterChange}
                isLoading={isLoading}
              />
            </motion.div>
          </TabsContent>

          {/* <TabsContent value="gateways" className="p-6 pt-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <PaymentGateways isLoading={isLoading} />
            </motion.div>
          </TabsContent> */}

         
        </Tabs>
      </Card>
    </div>
  )
}

