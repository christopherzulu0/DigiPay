'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"
import { Calendar as CalendarIcon, Download, Upload, History, DollarSign, Users, Clock, CheckCircle } from "lucide-react"
import { DateRange } from "react-day-picker"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'

// Mock data for demonstration purposes
const mockContributions = [
  { id: 1, userId: 101, amount: 500, contributionDate: '2023-06-01', paymentMethod: 'Bank Transfer', status: 'Pending', approvedById: null, approvedAt: null, notes: '' },
  { id: 2, userId: 102, amount: 750, contributionDate: '2023-06-02', paymentMethod: 'Mobile Money', status: 'Approved', approvedById: 201, approvedAt: '2023-06-03', notes: 'Regular contributor' },
  { id: 3, userId: 103, amount: 1000, contributionDate: '2023-06-03', paymentMethod: 'Bank Transfer', status: 'Pending', approvedById: null, approvedAt: null, notes: '' },
  { id: 4, userId: 104, amount: 250, contributionDate: '2023-06-04', paymentMethod: 'Mobile Money', status: 'Rejected', approvedById: null, approvedAt: null, notes: 'Insufficient funds' },
  { id: 5, userId: 105, amount: 1500, contributionDate: '2023-06-05', paymentMethod: 'Bank Transfer', status: 'Approved', approvedById: 202, approvedAt: '2023-06-06', notes: 'Large contribution' },
]

// Mock user data
const mockUsers = {
  101: { name: "John Doe", email: "john@example.com" },
  102: { name: "Jane Smith", email: "jane@example.com" },
  103: { name: "Bob Johnson", email: "bob@example.com" },
  104: { name: "Alice Brown", email: "alice@example.com" },
  105: { name: "Charlie Davis", email: "charlie@example.com" },
}

function DatePickerWithRange({ date, setDate }: { date: DateRange | undefined; setDate: (date: DateRange | undefined) => void }) {
  return (
    <div className={cn("grid gap-2")}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default function Contributions() {
  const [contributions, setContributions] = useState(mockContributions)
  const [selectedContribution, setSelectedContribution] = useState(null)
  const [selectedContributions, setSelectedContributions] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('all')
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: undefined, to: undefined })
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)

  useEffect(() => {
    // In a real application, you would fetch data from an API here
    // For now, we'll just use the mock data
  }, [])

  const handleApprove = (id) => {
    setContributions(contributions.map(c => 
      c.id === id ? {...c, status: 'Approved', approvedById: 201, approvedAt: new Date().toISOString()} : c
    ))
  }

  const handleReject = (id) => {
    setContributions(contributions.map(c => 
      c.id === id ? {...c, status: 'Rejected'} : c
    ))
  }

  const handleAddNote = (id, note) => {
    setContributions(contributions.map(c => 
      c.id === id ? {...c, notes: note} : c
    ))
  }

  const handleBulkApprove = () => {
    setContributions(contributions.map(c => 
      selectedContributions.includes(c.id) ? {...c, status: 'Approved', approvedById: 201, approvedAt: new Date().toISOString()} : c
    ))
    setSelectedContributions([])
  }

  const handleBulkReject = () => {
    setContributions(contributions.map(c => 
      selectedContributions.includes(c.id) ? {...c, status: 'Rejected'} : c
    ))
    setSelectedContributions([])
  }

  const handleExport = () => {
    // In a real application, you would generate a CSV or Excel file here
    console.log('Exporting contributions:', contributions)
  }

  const handleBatchUpload = () => {
    // In a real application, you would implement batch upload logic here
    console.log('Batch upload initiated')
  }

  const filteredContributions = contributions.filter(c => 
    (searchTerm === '' || c.userId.toString().includes(searchTerm) || c.amount.toString().includes(searchTerm)) &&
    (statusFilter === 'all' || c.status === statusFilter) &&
    (paymentMethodFilter === 'all' || c.paymentMethod === paymentMethodFilter) &&
    (!dateRange?.from || new Date(c.contributionDate) >= dateRange.from) &&
    (!dateRange?.to || new Date(c.contributionDate) <= dateRange.to)
  )

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredContributions.slice(indexOfFirstItem, indexOfLastItem)

  const totalPages = Math.ceil(filteredContributions.length / itemsPerPage)

  const statistics = {
    totalContributions: contributions.length,
    totalAmount: contributions.reduce((sum, c) => sum + c.amount, 0),
    pendingContributions: contributions.filter(c => c.status === 'Pending').length,
    approvedContributions: contributions.filter(c => c.status === 'Approved').length,
  }

  const chartData = contributions.reduce((acc, contribution) => {
    const date = new Date(contribution.contributionDate).toLocaleDateString()
    if (!acc[date]) {
      acc[date] = { date, totalAmount: 0, count: 0 }
    }
    acc[date].totalAmount += contribution.amount
    acc[date].count += 1
    return acc
  }, {})

  const sortedChartData = Object.values(chartData).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())

  return (
  <>
    <TabsContent value="contributions" className="space-y-6">
    <div className="container mx-auto p-4 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admin Contribution Management</h1>
        <div className="flex space-x-2">
          <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" />Export</Button>
          <Button onClick={handleBatchUpload}><Upload className="mr-2 h-4 w-4" />Batch Upload</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalContributions}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${statistics.totalAmount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Contributions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.pendingContributions}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Contributions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.approvedContributions}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Contribution List</TabsTrigger>
          <TabsTrigger value="chart">Contribution Chart</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex-1 w-full md:w-auto">
              <Input 
                type="text" 
                placeholder="Search contributions..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="space-x-2">
              <Button onClick={handleBulkApprove} disabled={selectedContributions.length === 0}>
                Approve Selected
              </Button>
              <Button onClick={handleBulkReject} variant="destructive" disabled={selectedContributions.length === 0}>
                Reject Selected
              </Button>
            </div>
            <div>
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredContributions.length)} of {filteredContributions.length} entries
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedContributions.length === currentItems.length}
                      onCheckedChange={(checked) => {
                        setSelectedContributions(checked ? currentItems.map(c => c.id) : [])
                      }}
                    />
                  </TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>User ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentItems.map((contribution) => (
                  <TableRow key={contribution.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedContributions.includes(contribution.id)}
                        onCheckedChange={(checked) => {
                          setSelectedContributions(
                            checked
                              ? [...selectedContributions, contribution.id]
                              : selectedContributions.filter((id) => id !== contribution.id)
                          )
                        }}
                      />
                    </TableCell>
                    <TableCell>{contribution.id}</TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help underline dotted">{contribution.userId}</span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Name: {mockUsers[contribution.userId].name}</p>
                            <p>Email: {mockUsers[contribution.userId].email}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell>${contribution.amount}</TableCell>
                    <TableCell>{new Date(contribution.contributionDate).toLocaleDateString()}</TableCell>
                    <TableCell>{contribution.paymentMethod}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        contribution.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        contribution.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {contribution.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" onClick={() => handleApprove(contribution.id)} disabled={contribution.status === 'Approved'}>Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleReject(contribution.id)} disabled={contribution.status === 'Rejected'}>Reject</Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => setSelectedContribution(contribution)}>Details</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Contribution Details</DialogTitle>
                            </DialogHeader>
                            {selectedContribution && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">ID</p>
                                    <p>{selectedContribution.id}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">User ID</p>
                                    <p>{selectedContribution.userId}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Amount</p>
                                    <p>${selectedContribution.amount}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Date</p>
                                    <p>{new Date(selectedContribution.contributionDate).toLocaleDateString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Payment Method</p>
                                    <p>{selectedContribution.paymentMethod}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Status</p>
                                    <p>{selectedContribution.status}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Approved By</p>
                                    <p>{selectedContribution.approvedById || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-500">Approved At</p>
                                    <p>{selectedContribution.approvedAt ? new Date(selectedContribution.approvedAt).toLocaleString() : 'N/A'}</p>
                                  </div>
                                </div>
                                <div>
                                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes</label>
                                  <textarea
                                    id="notes"
                                    rows={3}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                    value={selectedContribution.notes}
                                    onChange={(e) => handleAddNote(selectedContribution.id, e.target.value)}
                                  ></textarea>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button size="sm" variant="outline">
                                <History className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>View User Contribution History</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end space-x-2">
            <Button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
              Previous
            </Button>
            <Button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
              Next
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="chart">
          <Card>
            <CardHeader>
              <CardTitle>Contribution Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={sortedChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <RechartsTooltip />
                  <Bar yAxisId="left" dataKey="totalAmount" fill="#8884d8" name="Total Amount" />
                  <Bar yAxisId="right" dataKey="count" fill="#82ca9d" name="Number of Contributions" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
    </TabsContent>
  </>
  )
}