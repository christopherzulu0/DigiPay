'use client'

import { RoleGuard } from "@/components/role-guard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PiggyBank, AlertCircle, TrendingUp } from "lucide-react"

export default function ContributionAdminDashboard() {
  return (
    <RoleGuard allowedRoles={["CONTRIBUTION_ADMIN"]}>
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold">Contribution Management</h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
              <PiggyBank className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$245,600</div>
            </CardContent>
          </Card>
          {/* Add other stat cards */}
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending">Pending Approvals</TabsTrigger>
            <TabsTrigger value="missed">Missed Contributions</TabsTrigger>
            <TabsTrigger value="history">Contribution History</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
          {/* Add tab contents */}
        </Tabs>
      </div>
    </RoleGuard>
  )
}
