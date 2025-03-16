import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoanCalculator } from "@/components/loan-calculator"
import { FinancialOverview } from "@/components/financial-overview"
import { MemberActivityFeed } from "@/components/member-activity-feed"
import { NotificationCenter } from "@/components/notification-center"
import { InteractiveCalendar } from "@/components/interactive-calendar"
import MonthlyContributionCooperative from "./HomeComponents/MonthlyContributionCooperative"

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard Overview</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MonthlyContributionCooperative/>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FinancialOverview />
        <LoanCalculator />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MemberActivityFeed />
        <NotificationCenter />
        <InteractiveCalendar />
      </div>
    </div>
  )
}

