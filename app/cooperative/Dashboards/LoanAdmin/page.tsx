'use client'

import { RoleGuard } from "@/components/role-guard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Banknote, AlertCircle, TrendingUp } from "lucide-react"

export default function LoanAdminDashboard() {
  return (
    <RoleGuard allowedRoles={["LOAN_ADMIN"]}>
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold">Loan Administration</h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending">Pending Approvals</TabsTrigger>
            <TabsTrigger value="active">Active Loans</TabsTrigger>
            <TabsTrigger value="overdue">Overdue Loans</TabsTrigger>
            <TabsTrigger value="by-group">Loans by Group</TabsTrigger>
          </TabsList>
          {/* Add loan management content */}
        </Tabs>
      </div>
    </RoleGuard>
  )
}
