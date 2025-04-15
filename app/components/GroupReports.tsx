import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { addMonths, format, subMonths } from "date-fns"
import { useState, useEffect } from "react"
import { DateRange } from "react-day-picker"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Download } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { formatCurrency } from "@/lib/utils"

interface GroupReportsProps {
  cooperativeId: number
}

export function GroupReports({ cooperativeId }: GroupReportsProps) {
  const { toast } = useToast()
  const [date, setDate] = useState<DateRange | undefined>({
    from: subMonths(new Date(), 6),
    to: new Date(),
  })
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)

  const fetchReports = async () => {
    if (!date?.from || !date?.to) return

    setLoading(true)
    try {
      const response = await fetch(
        `/api/cooperatives/${cooperativeId}/reports?from=${date.from.toISOString()}&to=${date.to.toISOString()}`
      )
      if (!response.ok) {
        throw new Error("Failed to fetch reports")
      }
      const data = await response.json()
      setData(data)
    } catch (error) {
      console.error("Error fetching reports:", error)
      toast({
        title: "Error",
        description: "Failed to fetch reports. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [date])

  const handleExport = () => {
    try {
      if (!data) {
        console.error('Export failed: No data available')
        toast({
          title: "Error",
          description: "No data available to export",
          variant: "destructive",
        })
        return
      }

      // Log the data structure for debugging
      console.log('Export data:', {
        memberGrowth: data.memberGrowth,
        contributionData: data.contributionData,
        disbursementData: data.disbursementData
      })

      // Ensure all required data arrays exist and have matching lengths
      if (!Array.isArray(data.memberGrowth) || 
          !Array.isArray(data.contributionData) || 
          !Array.isArray(data.disbursementData)) {
        console.error('Export failed: Invalid data structure', {
          memberGrowth: Array.isArray(data.memberGrowth),
          contributionData: Array.isArray(data.contributionData),
          disbursementData: Array.isArray(data.disbursementData)
        })
        toast({
          title: "Error",
          description: "Data is not in the correct format for export",
          variant: "destructive",
        })
        return
      }

      if (data.memberGrowth.length !== data.contributionData.length ||
          data.memberGrowth.length !== data.disbursementData.length) {
        console.error('Export failed: Array lengths mismatch', {
          memberGrowthLength: data.memberGrowth.length,
          contributionDataLength: data.contributionData.length,
          disbursementDataLength: data.disbursementData.length
        })
        toast({
          title: "Error",
          description: "Data arrays have mismatched lengths",
          variant: "destructive",
        })
        return
      }

      // Create CSV rows with proper data validation
      const csvRows = [
        ["Month", "Members", "Contributions (KES)", "Loans (KES)", "Savings Withdrawals (KES)"],
        ...data.memberGrowth.map((item: any, index: number) => {
          const contributions = Number(data.contributionData[index]?.contributions) || 0
          const loans = Number(data.disbursementData[index]?.loans) || 0
          const savings = Number(data.disbursementData[index]?.savings) || 0

          return [
            item.month || '',
            item.members || 0,
            contributions.toLocaleString(),
            loans.toLocaleString(),
            savings.toLocaleString(),
          ]
        })
      ]

      // Convert to CSV with proper escaping
      const csvContent = csvRows
        .map(row => 
          row.map(cell => {
            const cellStr = String(cell)
            return /[",\n]/.test(cellStr) ? `"${cellStr.replace(/"/g, '""')}"` : cellStr
          }).join(',')
        )
        .join('\n')

      // Create and trigger download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      
      link.href = url
      link.download = `cooperative_report_${format(new Date(), 'yyyy-MM-dd')}.csv`
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: "Success",
        description: "Report exported successfully",
      })
    } catch (error) {
      console.error('Error exporting report:', error)
      toast({
        title: "Error",
        description: "Failed to export report. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <DatePickerWithRange date={date} setDate={setDate} />
          <Button variant="outline" disabled>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Loading...</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Loading...</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Loading...</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Disbursements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Loading...</div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <DatePickerWithRange date={date} setDate={setDate} />
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalMembers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.totalContributions)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.activeLoans}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Disbursements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.totalDisbursements)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Member Growth</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.memberGrowth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="members" fill="#3b82f6" name="Members" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contributions & Disbursements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.disbursementData.map((item: any, index: number) => ({
                  month: item.month,
                  contributions: data.contributionData[index].contributions,
                  loans: item.loans,
                  savings: item.savings,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="contributions" fill="#3b82f6" name="Contributions" />
                <Bar dataKey="loans" fill="#22c55e" name="Loans" />
                <Bar dataKey="savings" fill="#eab308" name="Savings Withdrawals" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 