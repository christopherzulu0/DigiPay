'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RoleGuard } from "@/components/role-guard"
import { MembersTable } from "@/components/members-table"
import { Users, CreditCard, AlertCircle, TrendingUp } from "lucide-react"

export default function GroupAdminDashboard() {
  return (
    <RoleGuard allowedRoles={["GROUP_ADMIN"]}>
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold">Group Administration</h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Group Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,234</div>
            </CardContent>
          </Card>
          {/* Add group-specific stats */}
        </div>

        <Tabs defaultValue="members" className="space-y-4">
          <TabsList>
            <TabsTrigger value="members">Group Members</TabsTrigger>
            <TabsTrigger value="contributions">Group Contributions</TabsTrigger>
            <TabsTrigger value="loans">Group Loans</TabsTrigger>
            <TabsTrigger value="settings">Group Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="members">
            <MembersTable filter="group-members" />
          </TabsContent>
          {/* Add other group-specific content */}
        </Tabs>
      </div>
    </RoleGuard>
  )
}
