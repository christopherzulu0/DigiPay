"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Download } from "lucide-react"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useAuth } from "@clerk/nextjs"
import { toast } from "sonner"
import { format, subMonths } from "date-fns"
import { DateRange } from "react-day-picker"

interface Cooperative {
  id: number
  name: string
  members: {
    user: {
      id: number
      firstName: string
      lastName: string
      email: string
    }
  }[]
}

interface ReportData {
  totalMembers: number
  totalContributions: number
  activeLoans: number
  totalDisbursements: number
  memberGrowth: {
    month: string
    members: number
  }[]
  contributionData: {
    month: string
    contributions: number
  }[]
  disbursementData: {
    month: string
    loans: number
    savings: number
  }[]
}

export function GroupReports() {
  const { userId } = useAuth()
  const [selectedGroup, setSelectedGroup] = useState<string>("")
  const [cooperatives, setCooperatives] = useState<Cooperative[]>([])
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subMonths(new Date(), 6),
    to: new Date()
  })

  // Fetch cooperatives
  useEffect(() => {
    const fetchCooperatives = async () => {
      try {
        const response = await fetch("/api/cooperatives")
        if (!response.ok) {
          throw new Error("Failed to fetch cooperatives")
        }
        const data = await response.json()
        if (data.cooperatives) {
          setCooperatives(data.cooperatives)
          if (data.cooperatives.length > 0) {
            setSelectedGroup(data.cooperatives[0].id.toString())
          }
        }
      } catch (error) {
        console.error("Error fetching cooperatives:", error)
        toast.error("Failed to fetch cooperatives")
      }
    }

    if (userId) {
      fetchCooperatives()
    }
  }, [userId])

  // Fetch report data
  useEffect(() => {
    const fetchReportData = async () => {
      if (!selectedGroup || !dateRange?.from || !dateRange?.to) return

      setLoading(true)
      try {
        console.log("Fetching reports with params:", {
          selectedGroup,
          from: dateRange.from.toISOString(),
          to: dateRange.to.toISOString()
        })
        const response = await fetch(
          `/api/cooperatives/${selectedGroup}/reports?from=${dateRange.from.toISOString()}&to=${dateRange.to.toISOString()}`
        )
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(`Failed to fetch report data: ${response.status} - ${errorData.error || response.statusText}`)
        }
        const data = await response.json()
        if (data) {
          setReportData(data)
        }
      } catch (error) {
        console.error("Error fetching report data:", error)
        toast.error(error instanceof Error ? error.message : "Failed to fetch report data")
      } finally {
        setLoading(false)
      }
    }

    fetchReportData()
  }, [selectedGroup, dateRange])

  const handleExport = async () => {
    if (!selectedGroup || !dateRange?.from || !dateRange?.to) return

    try {
      const response = await fetch(
        `/api/cooperatives/${selectedGroup}/reports/export?from=${dateRange.from.toISOString()}&to=${dateRange.to.toISOString()}`
      )
      if (!response.ok) {
        throw new Error("Failed to export report")
      }
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `cooperative-report-${format(new Date(), "yyyy-MM-dd")}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Error exporting report:", error)
      toast.error("Failed to export report")
    }
  }

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading reports...</p>
        </div>
      </div>
    )
  }

  if (!cooperatives.length) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">No cooperatives found</p>
        </div>
      </div>
    )
  }

  if (!reportData) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Select a date range to view reports</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Group Reports</CardTitle>
          <CardDescription>View detailed reports and statistics for all groups</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Select value={selectedGroup} onValueChange={setSelectedGroup}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                  {cooperatives.map((cooperative) => (
                    <SelectItem key={cooperative.id} value={cooperative.id.toString()}>
                      {cooperative.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <DateRangePicker
                date={dateRange}
                setDate={setDateRange}
                className="w-full"
              />
            </div>

            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={handleExport}
              disabled={!selectedGroup || !dateRange?.from || !dateRange?.to}
            >
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>

          <Tabs defaultValue="summary" className="space-y-4">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="members">Membership</TabsTrigger>
              <TabsTrigger value="contributions">Contributions</TabsTrigger>
              <TabsTrigger value="disbursements">Disbursements</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{reportData.totalMembers}</div>
                    <p className="text-xs text-muted-foreground">
                      {reportData.memberGrowth.length > 1 
                        ? `+${reportData.memberGrowth[reportData.memberGrowth.length - 1].members - reportData.memberGrowth[reportData.memberGrowth.length - 2].members} from last month`
                        : "No previous data"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">K{reportData.totalContributions.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      {reportData.contributionData.length > 1
                        ? `+K${(reportData.contributionData[reportData.contributionData.length - 1].contributions - reportData.contributionData[reportData.contributionData.length - 2].contributions).toLocaleString()} from last month`
                        : "No previous data"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{reportData.activeLoans}</div>
                    <p className="text-xs text-muted-foreground">Current active loans</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Disbursements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">K{reportData.totalDisbursements.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      {reportData.disbursementData.length > 1
                        ? `+K ${(reportData.disbursementData[reportData.disbursementData.length - 1].loans - reportData.disbursementData[reportData.disbursementData.length - 2].loans).toLocaleString()} from last month`
                        : "No previous data"}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="members">
              <Card>
                <CardHeader>
                  <CardTitle>Membership Growth</CardTitle>
                  <CardDescription>Total members over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.memberGrowth}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="members" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contributions">
              <Card>
                <CardHeader>
                  <CardTitle>Contribution Trends</CardTitle>
                  <CardDescription>Total contributions over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.contributionData}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`K${value.toLocaleString()}`, "Contributions"]} />
                      <Bar dataKey="contributions" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="disbursements">
              <Card>
                <CardHeader>
                  <CardTitle>Disbursement Categories</CardTitle>
                  <CardDescription>Breakdown of disbursements by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.disbursementData}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`K${value.toLocaleString()}`, ""]} />
                      <Bar dataKey="loans" name="Loans" fill="#8884d8" stackId="a" />
                      <Bar dataKey="savings" name="Savings" fill="#82ca9d" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

