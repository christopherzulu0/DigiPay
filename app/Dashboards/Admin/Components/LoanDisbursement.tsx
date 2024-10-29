'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { format, subDays, subMonths } from 'date-fns'
import { AlertTriangleIcon, Calendar, CalendarIcon, CheckIcon, ChevronDownIcon, DownloadIcon, EditIcon, EyeIcon, MoreHorizontalIcon, SearchIcon, TrashIcon, XIcon } from 'lucide-react'
import React,{useCallback, useMemo, useState} from 'react'
import { DateRange } from 'react-day-picker'


 // Mock data for recent disbursements
 const recentDisbursements = [
    { id: 1, loanApplicationId: 2, amountDisbursed: 15000, disbursementDate: '2023-05-20', approvedById: 101, approvedByName: 'John Doe', otpSent: '123456', status: 'Completed' },
    { id: 2, loanApplicationId: 5, amountDisbursed: 20000, disbursementDate: '2023-05-19', approvedById: 102, approvedByName: 'Jane Smith', otpSent: '234567', status: 'Pending' },
    { id: 3, loanApplicationId: 1, amountDisbursed: 8000, disbursementDate: '2023-05-18', approvedById: 103, approvedByName: 'Mike Johnson', otpSent: '345678', status: 'Completed' },
  ]

  const loanApplications = [
    { id: 1, name: 'Alice Johnson', amount: 8000, status: 'Pending', date: '2023-05-15', creditRating: 'Good', location: 'New York', type: 'Personal', risk: 'Medium' },
    { id: 2, name: 'Bob Williams', amount: 15000, status: 'Approved', date: '2023-05-14', creditRating: 'Excellent', location: 'Los Angeles', type: 'Business', risk: 'Low' },
    { id: 3, name: 'Carol Davis', amount: 5500, status: 'Rejected', date: '2023-05-13', creditRating: 'Poor', location: 'Chicago', type: 'Education', risk: 'High' },
    { id: 4, name: 'David Miller', amount: 12000, status: 'Pending', date: '2023-05-12', creditRating: 'Fair', location: 'Houston', type: 'Home', risk: 'Medium' },
    { id: 5, name: 'Eva Martinez', amount: 20000, status: 'Approved', date: '2023-05-11', creditRating: 'Good', location: 'Miami', type: 'Business', risk: 'Low' },
  ]

export default function LoanDisbursement() {
    // State definitions
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [isLoanDetailsOpen, setIsLoanDetailsOpen] = useState(false)
  const [sortColumn, setSortColumn] = useState('date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [amountRange, setAmountRange] = useState([0, 30000])
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedLoans, setSelectedLoans] = useState([])
  const [itemsPerPage, setItemsPerPage] = useState(5)

      // New state for loan disbursement form
  const [disbursementForm, setDisbursementForm] = useState({
    loanApplicationId: '',
    amountDisbursed: '',
    disbursementDate: new Date(),
    approvedById: '',
    otpSent: '',
    status: 'Pending',
  })

  // Memoized computations
  const filteredApplications = useMemo(() => {
    return loanApplications.filter(app => 
      app.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterStatus === 'all' || app.status.toLowerCase() === filterStatus.toLowerCase()) &&
      (filterType === 'all' || app.type.toLowerCase() === filterType.toLowerCase()) &&
      app.amount >= amountRange[0] && app.amount <= amountRange[1] &&
      (!dateRange?.from || new Date(app.date) >= dateRange.from) &&
      (!dateRange?.to || new Date(app.date) <= dateRange.to)
    )
  }, [loanApplications, searchTerm, filterStatus, filterType, amountRange, dateRange])

  const sortedApplications = useMemo(() => {
    return [...filteredApplications].sort((a, b) => {
      if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
      if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
      return 0
    })
  }, [filteredApplications, sortColumn, sortDirection])

  const paginatedApplications = useMemo(() => {
    return sortedApplications.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    )
  }, [sortedApplications, currentPage, itemsPerPage])

  const pageCount = Math.ceil(sortedApplications.length / itemsPerPage)

  // Event handlers
  const handleSort = useCallback((column: string) => {
    setSortColumn(column)
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
  }, [])

  const handlePageChange = useCallback((newPage: number) => {
    setCurrentPage(newPage)
  }, [])

  const handleLoanSelection = useCallback((loanId: number) => {
    setSelectedLoans(prev => 
      prev.includes(loanId) 
        ? prev.filter(id => id !== loanId)
        : [...prev, loanId]
    )
  }, [])

  const handleBulkAction = useCallback((action: string) => {
    console.log(`Bulk ${action} for loans:`, selectedLoans)
    setSelectedLoans([])
  }, [selectedLoans])

  const exportLoansData = useCallback(() => {
    console.log("Exporting loans data...")
  }, [])

   const handleDisbursementFormChange = (field: string, value: string | Date) => {
    setDisbursementForm(prev => ({ ...prev, [field]: value }))
  }

  const handleDisbursementSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Disbursing loan:", disbursementForm)
    // Here you would typically send this data to your backend
    // and then update the UI accordingly
  }

  // Render functions
  const renderLoansTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Loan Management</h2>
        <div className="flex space-x-2">
          <Button onClick={exportLoansData}>
            <DownloadIcon className="mr-2 h-4 w-4" />
            Export Data
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Loan Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div>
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
            <div>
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
                        <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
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
                        <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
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
                        <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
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
                        <ChevronDownIcon  className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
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
                        <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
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
                    <TableCell>${app.amount.toLocaleString()}</TableCell>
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
                            <MoreHorizontalIcon className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedLoan(app)
                            setIsLoanDetailsOpen(true)
                          }}>
                            <EyeIcon className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <EditIcon className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <TrashIcon className="mr-2 h-4 w-4" />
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
                value={`${itemsPerPage}`}
                onValueChange={(value) => {
                  setCurrentPage(1)
                  setItemsPerPage(Number(value))
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder={itemsPerPage} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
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

      {selectedLoans.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {selectedLoans.length} loan(s) selected
              </p>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('approve')}>
                  <CheckIcon className="mr-2 h-4 w-4" />
                  Approve Selected
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('reject')}>
                  <XIcon className="mr-2 h-4 w-4" />
                  Reject Selected
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction('review')}>
                  <AlertTriangleIcon className="mr-2 h-4 w-4" />
                  Mark for Review
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )

  const renderDisbursementTab = () => (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold">Loan Disbursement</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>Disburse Loan</CardTitle>
          <CardDescription>Fill out the form below to disburse a loan</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleDisbursementSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="loanApplicationId">Loan Application ID</Label>
                <Input
                  id="loanApplicationId"
                  value={disbursementForm.loanApplicationId}
                  onChange={(e) => handleDisbursementFormChange('loanApplicationId', e.target.value)}
                  placeholder="Enter Loan Application ID"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amountDisbursed">Amount Disbursed</Label>
                <Input
                  id="amountDisbursed"
                  type="number"
                  value={disbursementForm.amountDisbursed}
                  onChange={(e) => handleDisbursementFormChange('amountDisbursed', e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="disbursementDate">Disbursement Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={`w-full justify-start text-left font-normal ${!disbursementForm.disbursementDate && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {disbursementForm.disbursementDate ? format(disbursementForm.disbursementDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={disbursementForm.disbursementDate}
                      onSelect={(date) => handleDisbursementFormChange('disbursementDate', date || new Date())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="approvedById">Approved By (User ID)</Label>
                <Input
                  id="approvedById"
                  value={disbursementForm.approvedById}
                  onChange={(e) => handleDisbursementFormChange('approvedById', e.target.value)}
                  placeholder="Enter User ID"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="otpSent">OTP Sent</Label>
                <Input
                  id="otpSent"
                  value={disbursementForm.otpSent}
                  onChange={(e) => handleDisbursementFormChange('otpSent', e.target.value)}
                  placeholder="Enter OTP"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={disbursementForm.status}
                  onValueChange={(value) => handleDisbursementFormChange('status', value)}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full">Disburse Loan</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Disbursements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Loan Application ID</TableHead>
                <TableHead>Amount Disbursed</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Approved By</TableHead>
                <TableHead>OTP Sent</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentDisbursements.map((disbursement) => (
                <TableRow key={disbursement.id}>
                  <TableCell>{disbursement.id}</TableCell>
                  <TableCell>{disbursement.loanApplicationId}</TableCell>
                  <TableCell>${disbursement.amountDisbursed.toLocaleString()}</TableCell>
                  <TableCell>{disbursement.disbursementDate}</TableCell>
                  <TableCell>{disbursement.approvedByName} (ID: {disbursement.approvedById})</TableCell>
                  <TableCell>{disbursement.otpSent}</TableCell>
                  <TableCell>
                    <Badge variant={disbursement.status === 'Completed' ? 'success' : 'default'}>
                      {disbursement.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )


  return (
    <>
     <TabsContent value="disbursement">
                {renderDisbursementTab()}
              </TabsContent>
    </>
  )
}
