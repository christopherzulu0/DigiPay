import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GroupsOverview } from "@/components/organization/groups-overview"
import { GroupReports } from "@/components/organization/group-reports"
import { Communications } from "@/components/organization/communications"
import { GroupTemplates } from "@/components/organization/group-templates"
import { DocumentManager } from "@/components/organization/document-manager"
import { Button } from "@/components/ui/button"
import { Filter, BarChart2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { OrganizationMetrics } from "@/components/organization/organization-metrics"
import { OrganizationHeader } from "@/components/organization/organization-header"

export default function OrganizationPage() {
  return (
    <div className="space-y-6">
      <OrganizationHeader />

      <Card className="border-none shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
        <CardContent className="p-0">
          <OrganizationMetrics />
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList className="w-auto overflow-x-auto flex flex-nowrap justify-start">
            <TabsTrigger value="overview" className="flex-shrink-0">
              Groups Overview
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex-shrink-0">
              Reports & Analytics
            </TabsTrigger>
            <TabsTrigger value="communications" className="flex-shrink-0">
              Communications
            </TabsTrigger>
            {/* <TabsTrigger value="templates" className="flex-shrink-0">
              Templates
            </TabsTrigger> */}
            {/* <TabsTrigger value="documents" className="flex-shrink-0 " disabled>
              Documents
            </TabsTrigger> */}
          </TabsList>

          <div className="hidden md:flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8">
              <Filter className="h-3.5 w-3.5 mr-1" />
              Filters
            </Button>
            <Button variant="outline" size="sm" className="h-8">
              <BarChart2 className="h-3.5 w-3.5 mr-1" />
              Analytics
            </Button>
          </div>
        </div>

        <TabsContent value="overview" className="space-y-4">
          <GroupsOverview />
        </TabsContent>
        <TabsContent value="reports" className="space-y-4">
          <GroupReports />
        </TabsContent>
        <TabsContent value="communications" className="space-y-4">
          <Communications />
        </TabsContent>
        <TabsContent value="templates" className="space-y-4">
          <GroupTemplates />
        </TabsContent>
        <TabsContent value="documents" className="space-y-4">
          <DocumentManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}

