import type { Metadata } from "next"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RoleManagement } from "@/components/role-management"
import { GroupSettings } from "@/components/group-settings"
import { MemberStatistics } from "@/components/member-statistics"
import { ActivityLog } from "@/components/activity-log"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

export const metadata: Metadata = {
  title: "Group Management | Cooperative Loan Group Dashboard",
  description: "Manage your cooperative loan group settings, roles, and view statistics",
}

export default function GroupManagementPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Group Management</h1>
      <MemberStatistics />
      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles">Role Management</TabsTrigger>
          <TabsTrigger value="settings">Group Settings</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
        </TabsList>
        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Role Management</CardTitle>
              <CardDescription>Manage member roles and permissions</CardDescription>
            </CardHeader>
            <CardContent>
            <Suspense fallback={<SkeletonLoader/>}>
            <RoleManagement />
            </Suspense>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Group Settings</CardTitle>
              <CardDescription>Configure your cooperative group settings</CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<SkeletonLoader/>}>
              <GroupSettings />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>View recent activities and changes in the group</CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<SkeletonLoader/>}>
              <ActivityLog />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

