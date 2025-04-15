"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DateRangePicker } from "@/components/date-range-picker"
import { OverviewTab } from "@/components/analytics/overview-tab"
import { AnalyticsTab } from "@/components/analytics/analytics-tab"
import { ReportsTab } from "@/components/analytics/reports-tab"
import { NotificationsTab } from "@/components/analytics/notifications-tab"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function AnalyticsPage() {
  const handleExportData = () => {
    // Implement export functionality here
    console.log("Exporting data...")
  }

  return (
    <div className="flex-1 space-y-6 p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <DateRangePicker />
          <Button onClick={handleExportData} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>
      <div className="rounded-lg border bg-card">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="w-full border-b rounded-none justify-start p-0">
            <TabsTrigger
              value="overview"
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
            >
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
            >
              Reports
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
            >
              Notifications
            </TabsTrigger>
          </TabsList>
          <div className="p-6">
            <TabsContent value="overview" className="mt-0">
              <OverviewTab />
            </TabsContent>
            <TabsContent value="analytics" className="mt-0">
              <AnalyticsTab />
            </TabsContent>
            <TabsContent value="reports" className="mt-0">
              <ReportsTab />
            </TabsContent>
            <TabsContent value="notifications" className="mt-0">
              <NotificationsTab />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

