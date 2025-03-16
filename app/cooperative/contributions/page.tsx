import type { Metadata } from "next"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ContributionsTable } from "@/components/contributions-table"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"
import { ContributionsOverview } from "@/components/contributions-overview"

export const metadata: Metadata = {
  title: "Contributions | Cooperative Loan Group Dashboard",
  description: "Manage and track contributions in your cooperative loan group",
}

export default function ContributionsPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Contributions</h1>
      <Suspense fallback={<SkeletonLoader/>}>
      <ContributionsOverview />
      </Suspense>
      <Tabs defaultValue="contributions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="goals">Contribution Goals</TabsTrigger>
        </TabsList>
        <TabsContent value="contributions" className="space-y-4">
        <Suspense fallback={<SkeletonLoader/>}>
        <ContributionsTable />
        </Suspense>
        </TabsContent>
        <TabsContent value="goals" className="space-y-4">
          {/* ContributionGoals component will be added later */}
        </TabsContent>
      </Tabs>
    </div>
  )
}

