import type { Metadata } from "next"
import { ReportSelector } from "@/components/report-selector"
import { FinancialOverview } from "@/components/financial-overview"
import { MembershipGrowth } from "@/components/membership-growth"
import { LoanPerformance } from "@/components/loan-performance"
import { ContributionTrends } from "@/components/contribution-trends"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

export const metadata: Metadata = {
  title: "Reports | Cooperative Loan Group Dashboard",
  description: "Comprehensive reports and analytics for your cooperative loan group",
}

export default function ReportsPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Reports & Analytics</h1>
      {/* <Suspense fallback={<SkeletonLoader/>}>
      <ReportSelector />
      </Suspense> */}
    
      <div className="grid gap-6 md:grid-cols-2">
      <Suspense fallback={<SkeletonLoader/>}>
        <FinancialOverview />
        </Suspense>
        <Suspense fallback={<SkeletonLoader/>}>
        <MembershipGrowth />
        </Suspense>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
      <Suspense fallback={<SkeletonLoader/>}>
        <LoanPerformance />
        </Suspense>
        <Suspense fallback={<SkeletonLoader/>}>
        <ContributionTrends />
        </Suspense>
      </div>
    </div>
  )
}

