
import { SidebarInset } from "@/components/ui/sidebar"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { AppSidebar } from "../Dashboards/KycApprover/components/app-sidebar"
import { Header } from "../Dashboards/KycApprover/components/header"
import { DashboardShell } from "../Dashboards/KycApprover/components/dashboard-shell"
import { DashboardHeader } from "../Dashboards/KycApprover/components/dashboard-header"

const kycData = [
  { month: 'Jan', approved: 65, rejected: 18, pending: 40 },
  { month: 'Feb', approved: 59, rejected: 12, pending: 30 },
  { month: 'Mar', approved: 80, rejected: 15, pending: 55 },
  { month: 'Apr', approved: 81, rejected: 21, pending: 42 },
  { month: 'May', approved: 56, rejected: 24, pending: 38 },
  { month: 'Jun', approved: 55, rejected: 22, pending: 31 },
]

const riskData = [
  { level: 'Low', count: 245 },
  { level: 'Medium', count: 134 },
  { level: 'High', count: 76 },
]

export default function AnalyticsDashboardPage() {
  return (
    <>
      <AppSidebar />
      <SidebarInset className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <div className="flex-1 overflow-auto p-4 md:p-6">
          <DashboardShell>
            <DashboardHeader 
              heading="Analytics Dashboard" 
              text="View KYC process analytics and insights"
            />
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>KYC Applications Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={kycData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="approved" fill="#8884d8" />
                        <Bar dataKey="rejected" fill="#82ca9d" />
                        <Bar dataKey="pending" fill="#ffc658" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Risk Level Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="level" type="category" />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </DashboardShell>
        </div>
      </SidebarInset>
    </>
  )
}

