'use client'

import React, { useEffect, useState } from 'react'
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
import { DatePickerWithRange } from '@/components/ui/date-range-picker'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useToast } from "@/hooks/use-toast"
import { format } from 'date-fns'
import Image from 'next/image'
import axios from 'axios'
import { useQuery } from 'react-query'

interface LoanApplication {
  id: number
  user: {
    id: number
    firstName: string
    lastName: string
    email: string
    kyc?: {
      id: number
      idImage: string | null
      idNumber: string
      payslips: string[]
      bankStatements: string[]
      status: string
      createdAt: string
      updatedAt: string
    }
  }
  loan: {
    name: string
    amount: number
    duration: number
    percentage: number
  }
  amount: number
  status: string
  applicationDate: string
  purpose: string
  loanType: string
  creditRating?: {
    ratingLevel: string
  }
  approvedBy?: {
    firstName: string
    lastName: string
  }
}

const itemsPerPage = 5


function KpiItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted p-4 rounded-lg">
      <Label className="text-sm text-muted-foreground">{label}</Label>
      <div className="text-2xl font-bold mt-1">{value}</div>
    </div>
  )
}


export default function LoanApproval() {
  const { toast } = useToast()
  const [loanApplications, setLoanApplications] = useState<LoanApplication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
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

  const filteredApplications = loanApplications.filter((app: LoanApplication | null) => {
    if (!app || !app.user) return false;
    
    const fullName = `${app.user?.firstName || ''} ${app.user?.lastName || ''}`.toLowerCase()
    const searchMatch = fullName.includes(searchTerm.toLowerCase()) ||
      (app.loan?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const statusMatch = filterStatus === 'all' || (app.status || '').toLowerCase() === filterStatus.toLowerCase()
    const typeMatch = filterType === 'all' || (app.loanType || '').toLowerCase() === filterType.toLowerCase()
    const amountMatch = typeof app.amount === 'number' && app.amount >= amountRange[0] && app.amount <= amountRange[1]
    const dateMatch = app.applicationDate && (!dateRange?.from || new Date(app.applicationDate) >= dateRange.from) &&
      (!dateRange?.to || new Date(app.applicationDate) <= dateRange.to)

    return searchMatch && statusMatch && typeMatch && amountMatch && dateMatch
  })

  const sortedApplications = [...filteredApplications].sort((a: LoanApplication, b: LoanApplication) => {
    if (!a || !b) return 0;
    
    switch (sortColumn) {
      case 'name':
        const nameA = `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.toLowerCase();
        const nameB = `${b.user?.firstName || ''} ${b.user?.lastName || ''}`.toLowerCase();
        return sortDirection === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
      case 'amount':
        const amountA = a.amount || 0;
        const amountB = b.amount || 0;
        return sortDirection === 'asc' ? amountA - amountB : amountB - amountA;
      case 'status':
        const statusA = a.status || '';
        const statusB = b.status || '';
        return sortDirection === 'asc' ? 
          statusA.localeCompare(statusB) : 
          statusB.localeCompare(statusA);
      case 'type':
        const typeA = a.loanType || '';
        const typeB = b.loanType || '';
        return sortDirection === 'asc' ? 
          typeA.localeCompare(typeB) : 
          typeB.localeCompare(typeA);
      case 'date':
        const dateA = new Date(a.applicationDate || 0).getTime();
        const dateB = new Date(b.applicationDate || 0).getTime();
        return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      default:
        return 0;
    }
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


  useEffect(() => {
    fetchLoanApplications()
  }, [])

  const fetchLoanApplications = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/cooperative/loans')
      if (!response.ok) {
        throw new Error('Failed to fetch loan applications')
      }
      const data = await response.json()
      setLoanApplications(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch loan applications')
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch loan applications. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveLoan = async (loan: LoanApplication) => {
    try {
      // Get the current user's ID
      const currentUserResponse = await axios.get('/api/auth/user-role')
      
      // Check if the current user is trying to approve their own loan
      if (loan.user.id === currentUserResponse.data.id) {
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "You cannot approve/reject your own loan application",
        })
        return;
      }

      const response = await fetch(`/api/cooperative/loans/${loan.id}/approve`, {
        method: 'POST',
      })
      if (!response.ok) {
        throw new Error('Failed to approve loan')
      }
      toast({
        title: "Success",
        description: "Loan application approved successfully",
      })
      await fetchLoanApplications() // Refresh the list
    } catch (error: any) {
      console.error('Error approving loan:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to approve loan application",
      })
    }
  }

  const handleRejectLoan = async (loan: LoanApplication) => {
    try {
      // Get the current user's ID
      const currentUserResponse = await axios.get('/api/auth/user-role')
      
      // Check if the current user is trying to reject their own loan
      if (loan.user.id === currentUserResponse.data.id) {
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "You cannot approve/reject your own loan application",
        })
        return;
      }

      const response = await fetch(`/api/cooperative/loans/${loan.id}/reject`, {
        method: 'POST',
      })
      if (!response.ok) {
        throw new Error('Failed to reject loan')
      }
      toast({
        title: "Success",
        description: "Loan application rejected successfully",
      })
      await fetchLoanApplications() // Refresh the list
    } catch (error: any) {
      console.error('Error rejecting loan:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to reject loan application",
      })
    }
  }

  // ... (rest of the component remains largely the same, but use the fetched loanApplications instead of the mock data)

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (error) {
    return <div>Error: {error}</div>
  }


  return (
   <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
     
        <div className="flex flex-wrap gap-2">
          <Dialog>
            {/* <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Loan Application
              </Button>
            </DialogTrigger> */}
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
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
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
                    <TableCell className="font-medium">
                      {app.user ? `${app.user.firstName || ''} ${app.user.lastName || ''}` : 'N/A'}
                    </TableCell>
                    <TableCell>ZMK{app.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={app.status === 'APPROVED' ? 'success' : app.status === 'REJECTED' ? 'destructive' : 'default'}>
                        {app.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{app.loanType}</TableCell>
                    <TableCell>{format(new Date(app.applicationDate), 'MMM dd, yyyy')}</TableCell>
                    <TableCell>
                      <Badge variant={app.creditRating?.ratingLevel === 'EXCELLENT' ? 'success' : app.creditRating?.ratingLevel === 'POOR' ? 'destructive' : 'default'}>
                        {app.creditRating?.ratingLevel || 'N/A'}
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
                          <DropdownMenuItem onClick={() => handleApproveLoan(app)} disabled={app.status === 'APPROVED'}>
                            <Check className="mr-2 h-4 w-4" />
                            Approve
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRejectLoan(app)} disabled={app.status === 'REJECTED'}>
                            <X className="mr-2 h-4 w-4" />
                            Reject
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
        <DialogContent className="sm:max-w-[800px]">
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
                {selectedLoan.user.kyc ? (
                  <div className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold">ID Document</Label>
                      {selectedLoan.user.kyc.idImage ? (
                        <div className="mt-2 relative aspect-[16/9] w-full">
                          <Image
                            src={selectedLoan.user.kyc.idImage}
                            alt="ID Document"
                            fill
                            className="object-contain rounded-md border"
                            unoptimized
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute bottom-2 right-2"
                            onClick={() => window.open(selectedLoan.user.kyc.idImage, '_blank')}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-2">No ID document uploaded</p>
                      )}
                    </div>

                    <div>
                      <Label className="text-base font-semibold">Payslips</Label>
                      {selectedLoan?.user?.kyc?.payslips && selectedLoan.user.kyc.payslips.length > 0 ? (
                        <div className="mt-2 grid grid-cols-2 gap-4">
                          {(selectedLoan.user.kyc.payslips as string[]).map((payslip: string, index: number) => (
                            <div key={index} className="relative aspect-[16/9]">
                              <Image
                                src={payslip}
                                alt={`Payslip ${index + 1}`}
                                fill
                                className="object-contain rounded-md border"
                                unoptimized
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                className="absolute bottom-2 right-2"
                                onClick={() => window.open(payslip, '_blank')}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-2">No payslips uploaded</p>
                      )}
                    </div>

                    <div>
                      <Label className="text-base font-semibold">Bank Statements</Label>
                      {selectedLoan?.user?.kyc?.bankStatements && selectedLoan.user.kyc.bankStatements.length > 0 ? (
                        <div className="mt-2 grid grid-cols-2 gap-4">
                          {(selectedLoan.user.kyc.bankStatements as string[]).map((statement: string, index: number) => (
                            <div key={index} className="relative aspect-[16/9]">
                              <Image
                                src={statement}
                                alt={`Bank Statement ${index + 1}`}
                                fill
                                className="object-contain rounded-md border"
                                unoptimized
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                className="absolute bottom-2 right-2"
                                onClick={() => window.open(statement, '_blank')}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-2">No bank statements uploaded</p>
                      )}
                    </div>

                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">KYC Status: <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            selectedLoan.user.kyc.status === 'APPROVED' 
                              ? 'bg-green-100 text-green-800'
                              : selectedLoan.user.kyc.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>{selectedLoan.user.kyc.status}</span></p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Last updated: {selectedLoan.user.kyc.updatedAt ? format(new Date(selectedLoan.user.kyc.updatedAt), 'MMM dd, yyyy HH:mm') : 'N/A'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`/admin/kyc/${selectedLoan.user.id}`, '_blank')}
                        >
                          View Full KYC
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8">
                    <AlertTriangle className="h-8 w-8 text-yellow-500 mb-4" />
                    <p className="text-lg font-semibold mb-2">No KYC Information</p>
                    <p className="text-sm text-muted-foreground text-center">
                      This user has not submitted their KYC information yet.
                    </p>
                  </div>
                )}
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
    </>
  )
}