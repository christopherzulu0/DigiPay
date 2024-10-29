'use client'


import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { format, subDays } from 'date-fns'
import { DownloadIcon, PlusIcon, RefreshCcwIcon } from 'lucide-react'
import React,{useState} from 'react'
import { Label } from 'recharts'

export default function Reports() {
   // New state for reports
   const [selectedReportType, setSelectedReportType] = useState('monthly')
   const [isGeneratingReport, setIsGeneratingReport] = useState(false);
   const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
   


  const handleGenerateReport = () => {
    setIsGeneratingReport(true)
    // Simulating report generation
    setTimeout(() => {
      setIsGeneratingReport(false)
      // Here you would typically trigger a download or display the report
    }, 2000)
  }
  return (
    <>
    <TabsContent value="reports" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold">Reports</h2>
                  <Button onClick={handleGenerateReport} disabled={isGeneratingReport}>
                    {isGeneratingReport ? (
                      <>
                        <RefreshCcwIcon className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <PlusIcon className="mr-2 h-4 w-4" />
                        Generate New Report
                      </>
                    )}
                  </Button>
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle>Report Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="reportType">Report Type</Label>
                        <Select value={selectedReportType} onValueChange={setSelectedReportType}>
                          <SelectTrigger id="reportType">
                            <SelectValue placeholder="Select report type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily Report</SelectItem>
                            <SelectItem value="weekly">Weekly Report</SelectItem>
                            <SelectItem value="monthly">Monthly Report</SelectItem>
                            <SelectItem value="quarterly">Quarterly Report</SelectItem>
                            <SelectItem value="annual">Annual Report</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date Range</Label>
                        <DateRangePicker date={dateRange} setDate={setDateRange} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Generated Reports</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Report Name</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Date Generated</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>Monthly Loan Summary</TableCell>
                          <TableCell>Monthly</TableCell>
                          <TableCell>{format(new Date(), 'yyyy-MM-dd')}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">
                              <DownloadIcon className="mr-2 h-4 w-4" />
                              Download
                            </Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Q2 Financial Report</TableCell>
                          <TableCell>Quarterly</TableCell>
                          <TableCell>{format(subDays(new Date(), 15), 'yyyy-MM-dd')}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">
                              <DownloadIcon className="mr-2 h-4 w-4" />
                              Download
                            </Button>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>User Growth Analysis</TableCell>
                          <TableCell>Annual</TableCell>
                          <TableCell>{format(subDays(new Date(), 45), 'yyyy-MM-dd')}</TableCell>
                          <TableCell>
                            <Button variant="outline" size="sm">
                              <DownloadIcon className="mr-2 h-4 w-4" />
                              Download
                            </Button>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
    </>
  )
}
