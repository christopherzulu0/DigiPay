"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { addDays, format } from "date-fns"
import { DateRange } from "react-day-picker"
import { Download, FileSpreadsheet, FileType, Loader2 } from "lucide-react"
import { toast } from "sonner"

type ReportType = "loans" | "contributions" | "members" | "financial"
type FileFormat = "xlsx" | "csv"

interface ReportTypeConfig {
  label: string
  description: string
  endpoint: string
  filename: string
}

const REPORT_TYPES: Record<ReportType, ReportTypeConfig> = {
  loans: {
    label: "Loan Applications Report",
    description: "Export loan applications data with status and amounts",
    endpoint: "/api/reports/loans",
    filename: "loan-applications-report"
  },
  contributions: {
    label: "Contributions Report",
    description: "Export member contributions with dates and amounts",
    endpoint: "/api/reports/contributions",
    filename: "contributions-report"
  },
  members: {
    label: "Members Report",
    description: "Export member details and their status",
    endpoint: "/api/reports/members",
    filename: "members-report"
  },
  financial: {
    label: "Financial Report",
    description: "Export financial overview with income and expenses",
    endpoint: "/api/reports/financial",
    filename: "financial-report"
  }
}

export function ReportSelector() {
  const [selectedReport, setSelectedReport] = useState<ReportType>("loans")
  const [fileFormat, setFileFormat] = useState<FileFormat>("xlsx")
  const [date, setDate] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  })
  const [loading, setLoading] = useState(false)

  const handleGenerateReport = async () => {
    if (!date?.from || !date?.to) {
      toast.error("Please select a date range")
      return
    }

    try {
      setLoading(true)
      const params = new URLSearchParams({
        startDate: new Date('2023-01-01').toISOString(),
        endDate: new Date('2023-12-31').toISOString(),
        format: fileFormat
      })

      console.log("Generating report with params:", params.toString())

      const response = await fetch(`${REPORT_TYPES[selectedReport].endpoint}?${params}`)
      
      console.log("Response status:", response.status)
      if (!response.ok) {
        const errorData = await response.json()
        console.error("Error response:", errorData)
        throw new Error(errorData.error || "Failed to generate report")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${REPORT_TYPES[selectedReport].filename}-${format(date.from, 'yyyy-MM-dd')}-to-${format(date.to, 'yyyy-MM-dd')}.${fileFormat}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("Report generated successfully")
    } catch (error) {
      console.error("Error generating report:", error)
      toast.error(error instanceof Error ? error.message : "Failed to generate report")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid gap-6 md:grid-cols-[1fr,200px,200px,auto] items-end">
          <div className="space-y-2">
            <Select
              value={selectedReport}
              onValueChange={(value) => setSelectedReport(value as ReportType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(REPORT_TYPES).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex flex-col">
                      <span>{config.label}</span>
                      <span className="text-xs text-muted-foreground">{config.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DatePickerWithRange date={date} setDate={setDate} />

          <Select 
            value={fileFormat}
            onValueChange={(value) => setFileFormat(value as FileFormat)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="xlsx">
                <div className="flex items-center">
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Excel (XLSX)
                </div>
              </SelectItem>
              <SelectItem value="csv">
                <div className="flex items-center">
                  <FileType className="mr-2 h-4 w-4" />
                  CSV
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleGenerateReport} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Generate Report
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

