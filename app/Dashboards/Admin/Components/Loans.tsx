'use client'

import React, { useState } from 'react'
import { TabsContent, Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Check, ChevronDown, Download, Edit, Eye, MoreHorizontal, Plus, Search, Trash, X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Area, AreaChart, Bar, BarChart, Legend, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip } from 'recharts'
import { DateRange } from 'react-day-picker'
import { subDays } from 'date-fns'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

// Mock data for loan performance
const loanPerformanceData = [
  { month: 'Jan', onTime: 95, late: 5 },
  { month: 'Feb', onTime: 93, late: 7 },
  { month: 'Mar', onTime: 97, late: 3 },
  { month: 'Apr', onTime: 94, late: 6 },
  { month: 'May', onTime: 96, late: 4 },
  { month: 'Jun', onTime: 98, late: 2 },
]

// Mock data for loan applications
const loanApplications = [
  { id: 1, name: 'Alice Johnson', amount: 8000, status: 'Pending', date: '2023-05-15', creditRating: 'Good', location: 'New York', type: 'Personal', risk: 'Medium' },
  { id: 2, name: 'Bob Williams', amount: 15000, status: 'Approved', date: '2023-05-14', creditRating: 'Excellent', location: 'Los Angeles', type: 'Business', risk: 'Low' },
  { id: 3, name: 'Carol Davis', amount: 5500, status: 'Rejected', date: '2023-05-13', creditRating: 'Poor', location: 'Chicago', type: 'Education', risk: 'High' },
  { id: 4, name: 'David Miller', amount: 12000, status: 'Pending', date: '2023-05-12', creditRating: 'Fair', location: 'Houston', type: 'Home', risk: 'Medium' },
  { id: 5, name: 'Eva Martinez', amount: 20000, status: 'Approved', date: '2023-05-11', creditRating: 'Good', location: 'Miami', type: 'Business', risk: 'Low' },
]

const itemsPerPage = 5


function KpiItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted p-4 rounded-lg">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  )
}


export default function Loans() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [amountRange, setAmountRange] = useState([0, 30000])
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
  const [selectedLoans, setSelectedLoans] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [sortColumn, setSortColumn] = useState('date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [isLoanDetailsOpen, setIsLoanDetailsOpen] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<any>(null)

  const filteredApplications = loanApplications.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterStatus === 'all' || app.status.toLowerCase() === filterStatus.toLowerCase()) &&
    (filterType === 'all' || app.type.toLowerCase() === filterType.toLowerCase()) &&
    app.amount >= amountRange[0] && app.amount <= amountRange[1] &&
    (!dateRange?.from || new Date(app.date) >= dateRange.from) &&
    (!dateRange?.to || new Date(app.date) <= dateRange.to)
  )

  const sortedApplications = [...filteredApplications].sort((a, b) => {
    if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
    if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const paginatedApplications = sortedApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const pageCount = Math.ceil(sortedApplications.length / itemsPerPage)

  const handleBulkAction = (action: string) => {
    console.log(`Bulk ZMK{action} for loans:`, selectedLoans)
    setSelectedLoans([])
  }

  const exportLoansData = () => {
    console.log("Exporting loans data...")
  }

  const handleSort = (column: string) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const handleLoanSelection = (id: number) => {
    setSelectedLoans(prev => 
      prev.includes(id) ? prev.filter(loanId => loanId !== id) : [...prev, id]
    )
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  return (
    <TabsContent value="loans" className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-3xl font-bold">Loan Management</h2>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Loan Application
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>New Loan Application</DialogTitle>
              </DialogHeader>
              <form className="space-y-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input id="name" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Amount
                  </Label>
                  <Input id="amount" type="number" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">
                    Type
                  </Label>
                  <Select>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select loan type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="personal">Personal</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="home">Home</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="term" className="text-right">
                    Term (months)
                  </Label>
                  <Input id="term" type="number" className="col-span-3" />
                </div>
              </form>
              <DialogFooter>
                <Button type="submit">Submit Application</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={exportLoansData}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>


      <Card className="w-full">
      <CardHeader>
        <CardTitle>Loan Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="md:col-span-2 lg:col-span-2">
            <h3 className="text-lg font-semibold mb-2">Monthly Payment Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={loanPerformanceData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="month" type="category" axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  formatter={(value, name) => [`${value}%`, name]}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="onTime" name="On-Time Payments" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                <Bar dataKey="late" name="Late Payments" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Key Performance Indicators</h3>
            <div className="space-y-6">
              <KpiItem label="Total Loans" value="1,234" />
              <KpiItem label="Average Loan Amount" value="ZMK 15,678" />
              <KpiItem label="On-Time Payment Rate" value="95.8%" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  

      <Card>
        <CardHeader>
          <CardTitle>Loan Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="w-[150px]">
              <Label htmlFor="status-filter">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger id="status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-[150px]">
              <Label htmlFor="type-filter">Type</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger id="type-filter">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="home">Home</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-[200px]">
              <Label>Amount Range</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  value={amountRange[0]}
                  onChange={(e) => setAmountRange([parseInt(e.target.value), amountRange[1]])}
                  className="w-20"
                />
                <span>to</span>
                <Input
                  type="number"
                  value={amountRange[1]}
                  onChange={(e) => setAmountRange([amountRange[0], parseInt(e.target.value)])}
                  className="w-20"
                />
              </div>
            </div>
            <div className="w-[250px]">
              <Label>Date Range</Label>
              <DateRangePicker date={dateRange} setDate={setDateRange} />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={selectedLoans.length === paginatedApplications.length}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedLoans(paginatedApplications.map(app => app.id))
                        } else {
                          setSelectedLoans([])
                        }
                      }}
                    />
                  </TableHead>
                  <TableHead className="w-[150px]">
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('name')}
                    >
                      Name
                      {sortColumn === 'name' && (
                        <ChevronDown className={`ml-2 h-4 w-4 ZMK{sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('amount')}
                    >
                      Amount
                      {sortColumn === 'amount' && (
                        <ChevronDown className={`ml-2 h-4 w-4 ZMK{sortDirection === 
                        'desc' ? 'transform rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('status')}
                    >
                      Status
                      {sortColumn === 'status' && (
                        <ChevronDown className={`ml-2 h-4 w-4 ZMK{sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('type')}
                    >
                      Type
                      {sortColumn === 'type' && (
                        <ChevronDown className={`ml-2 h-4 w-4 ZMK{sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('date')}
                    >
                      Date
                      {sortColumn === 'date' && (
                        <ChevronDown className={`ml-2 h-4 w-4 ZMK{sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedApplications.map(app => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedLoans.includes(app.id)}
                        onCheckedChange={() => handleLoanSelection(app.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{app.name}</TableCell>
                    <TableCell>ZMK{app.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={app.status === 'Approved' ? 'success' : app.status === 'Rejected' ? 'destructive' : 'default'}>
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{app.type}</TableCell>
                    <TableCell>{app.date}</TableCell>
                    <TableCell>
                      <Badge variant={app.risk === 'Low' ? 'success' : app.risk === 'High' ? 'destructive' : 'default'}>
                        {app.risk}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedLoan(app)
                            setIsLoanDetailsOpen(true)
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="flex-1 text-sm text-muted-foreground">
              {selectedLoans.length} of {sortedApplications.length} row(s) selected.
            </div>
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <Select
                value={`ZMK{itemsPerPage}`}
                onValueChange={(value) => {
                  setCurrentPage(1)
                  // setItemsPerPage(Number(value))
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder={itemsPerPage} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`ZMK{pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-[100px] items-center justify-center text-sm font-medium">
              Page {currentPage} of {pageCount}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pageCount}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isLoanDetailsOpen} onOpenChange={setIsLoanDetailsOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Loan Details</DialogTitle>
          </DialogHeader>
          
          {selectedLoan && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="repayment">Repayment</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-medium">Name</Label>
                    <div>{selectedLoan.name}</div>
                  </div>
                  <div>
                    <Label className="font-medium">Amount</Label>
                    <div>ZMK{selectedLoan?.amount?.toLocaleString()}</div>
                  </div>
                  <div>
                    <Label className="font-medium">Status</Label>
                    <Badge variant={selectedLoan.status === 'Approved' ? 'success' : selectedLoan.status === 'Rejected' ? 'destructive' : 'default'}>
                      {selectedLoan.status}
                    </Badge>
                  </div>
                  <div>
                    <Label className="font-medium">Type</Label>
                    <div>{selectedLoan.type}</div>
                  </div>
                  <div>
                    <Label className="font-medium">Date</Label>
                    <div>{selectedLoan.date}</div>
                  </div>
                  <div>
                    <Label className="font-medium">Risk</Label>
                    <Badge variant={selectedLoan.risk === 'Low' ? 'success' : selectedLoan.risk === 'High' ? 'destructive' : 'default'}>
                      {selectedLoan.risk}
                    </Badge>
                  </div>
                  <div>
                    <Label className="font-medium">Credit Rating</Label>
                    <div>{selectedLoan.creditRating}</div>
                  </div>
                  <div>
                    <Label className="font-medium">Location</Label>
                    <div>{selectedLoan.location}</div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="repayment" className="space-y-4">
                <div>
                  <Label className="font-medium">Repayment Schedule</Label>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart
                      data={[
                        { month: 'Jan', payment: 500 },
                        { month: 'Feb', payment: 500 },
                        { month: 'Mar', payment: 500 },
                        { month: 'Apr', payment: 500 },
                        { month: 'May', payment: 500 },
                        { month: 'Jun', payment: 500 },
                      ]}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <XAxis dataKey="month" />
                      <YAxis />
                      <RechartsTooltip />
                      <Area type="monotone" dataKey="payment" stroke="#8884d8" fill="#8884d8" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <Label className="font-medium">Next Payment Due</Label>
                  <div>July 1, 2023</div>
                </div>
                <div>
                  <Label className="font-medium">Total Repaid</Label>
                  <div>ZMK3,000 / ZMK15,000</div>
                </div>
              </TabsContent>
              <TabsContent value="documents" className="space-y-4">
                <div>
                  <Label className="font-medium">Uploaded Documents</Label>
                  <ul className="list-disc pl-5 mt-2">
                    <li>Loan Agreement</li>
                    <li>Proof of Income</li>
                    <li>Bank Statements</li>
                  </ul>
                </div>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Upload New Document
                </Button>
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button onClick={() => setIsLoanDetailsOpen(false)} variant="outline">Close</Button>
            <Button onClick={() => console.log('Edit loan:', selectedLoan)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Loan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedLoans.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                {selectedLoans.length} loan(s) selected
              </p>
              <div className="flex flex-wrap justify-center sm:justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('approve')}>
                  <Check className="mr-2 h-4 w-4" />
                  Approve Selected
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('reject')}>
                  <X className="mr-2 h-4 w-4" />
                  Reject Selected
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('review')}>
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Mark for Review
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </TabsContent>
  )
}