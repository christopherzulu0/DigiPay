'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, LineChart, Line, Tooltip, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter } from "recharts"
import { CalendarIcon, CreditCard, DollarSign, Users, FileText, CheckCircle, XCircle, AlertCircle, Search, ChevronDown, ChevronUp, Loader2, Filter, BarChart2, Clock, FileCheck, UserCheck, Settings, Moon, Sun, Download, Upload, Trash2, Eye, EyeOff, ArrowUpDown, MoreHorizontal } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ColumnDef } from "@tanstack/react-table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { flexRender, getCoreRowModel, useReactTable, getPaginationRowModel, getSortedRowModel, SortingState, ColumnFiltersState, getFilteredRowModel } from "@tanstack/react-table"
import { useToast } from "@/hooks/use-toast"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Calendar } from "@/components/ui/calendar"
import { DateRangePicker } from "@/components/ui/date-range-picker"

type LoanApplication = {
  id: number
  userId: number
  loanId: number
  amountRequested: number
  repaymentPeriod: number
  creditScore: number
  status: 'pending' | 'approved' | 'rejected'
  applicationDate: string
  riskAssessment: number
}

type User = {
  id: number
  firstName: string
  lastName: string
  nrcPassportNumber: string
  email: string
  avatar: string
}

type Loan = {
  id: number
  name: string
  amount: number
  duration: number
  percentage: number
}

type CreditHistory = {
  date: string
  score: number
}

type ApproverAction = {
  id: number
  applicationId: number
  action: 'viewed' | 'approved' | 'rejected'
  timestamp: string
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
    },
  })

  return (
    <div>
      <div className="flex items-center justify-between py-4">
        <Input
          placeholder="Search all applications..."
          value={globalFilter ?? ""}
          onChange={(event) => setGlobalFilter(String(event.target.value))}
          className="max-w-sm"
        />
        <div className="flex items-center space-x-2">
          <Select
            value={(table.getColumn("status")?.getFilterValue() as string) ?? "all"}
            onValueChange={(value) =>
              table.getColumn("status")?.setFilterValue(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => {
            table.resetColumnFilters()
            setGlobalFilter('')
          }}>
            Reset Filters
          </Button>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function LoanApproverDashboard() {
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [creditHistory, setCreditHistory] = useState<CreditHistory[]>([])
  const [approverActions, setApproverActions] = useState<ApproverAction[]>([])
  const [selectedApplications, setSelectedApplications] = useState<number[]>([])
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date } | undefined>(undefined)
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        // Simulating API calls
        const [applicationsData, usersData, loansData, creditHistoryData, approverActionsData] = await Promise.all([
          fetchApplications(),
          fetchUsers(),
          fetchLoans(),
          fetchCreditHistory(),
          fetchApproverActions()
        ])

        setApplications(applicationsData)
        setUsers(usersData)
        setLoans(loansData)
        setCreditHistory(creditHistoryData)
        setApproverActions(approverActionsData)
      } catch (error) {
        console.error('Error fetching data:', error)
        toast({
          title: "Error",
          description: "Failed to fetch data. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [toast])

  const columns: ColumnDef<LoanApplication>[] = useMemo(() => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "ID",
    },
    {
      accessorKey: "userId",
      header: "Applicant",
      cell: ({ row }) => {
        const user = users.find(u => u.id === row.original.userId)
        return user ? (
          <div className="flex items-center space-x-2">
            <Avatar>
              <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
              <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
            </Avatar>
            <span>{user.firstName} {user.lastName}</span>
          </div>
        ) : 'Unknown'
      },
    },
    {
      accessorKey: "loanId",
      header: "Loan Type",
      cell: ({ row }) => {
        const loan = loans.find(l => l.id === row.original.loanId)
        return loan ? loan.name : 'Unknown'
      },
    },
    {
      accessorKey: "amountRequested",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => `$${row.original.amountRequested.toLocaleString()}`,
    },
    {
      accessorKey: "creditScore",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Credit Score
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    },
    {
      accessorKey: "riskAssessment",
      header: "Risk",
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Progress value={(1 - row.original.riskAssessment) * 100} className="w-[60px]" />
          <span>{(row.original.riskAssessment * 100).toFixed(1)}%</span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.status === 'approved' ? 'success' : row.original.status === 'rejected' ? 'destructive' : 'default'}>
          {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
        </Badge>
      ),
    },
    {
      accessorKey: "applicationDate",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Application Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setSelectedApplication(row.original)}>
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleStatusChange(row.original.id, 'approved')}>
              
              Approve
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleStatusChange(row.original.id, 'rejected')}>
              Reject
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], [users, loans])

  const chartData = useMemo(() => [
    { name: 'Pending', value: applications.filter(a => a.status === 'pending').length },
    { name: 'Approved', value: applications.filter(a => a.status === 'approved').length },
    { name: 'Rejected', value: applications.filter(a => a.status === 'rejected').length },
  ], [applications])

  const chartConfig = {
    value: {
      label: "Count",
      color: "hsl(var(--primary))"
    }
  }

  const handleStatusChange = useCallback((id: number, newStatus: 'pending' | 'approved' | 'rejected') => {
    setApplications(prevApplications => 
      prevApplications.map(app =>
        app.id === id ? { ...app, status: newStatus } : app
      )
    )
    setApproverActions(prevActions => [...prevActions, {
      id: prevActions.length + 1,
      applicationId: id,
      action: newStatus === 'approved' ? 'approved' : 'rejected',
      timestamp: new Date().toISOString()
    }])
    toast({
      title: "Application Updated",
      description: `Application #${id} status changed to ${newStatus}`,
    })
  }, [toast])

  const handleBatchProcess = useCallback((action: 'approve' | 'reject') => {
    setApplications(prevApplications => 
      prevApplications.map(app =>
        selectedApplications.includes(app.id) ? { ...app, status: action === 'approve' ? 'approved' : 'rejected' } : app
      )
    )
    const newActions = selectedApplications.map(id => ({
      id: approverActions.length + 1,
      applicationId: id,
      action: action === 'approve' ? 'approved' : 'rejected',
      timestamp: new Date().toISOString()
    }))
    setApproverActions(prevActions => [...prevActions, ...newActions])
    toast({
      title: "Batch Process Complete",
      description: `${selectedApplications.length} applications ${action === 'approve' ? 'approved' : 'rejected'}`,
    })
    setSelectedApplications([])
  }, [selectedApplications, approverActions.length, toast])

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prevMode => !prevMode)
    document.documentElement.classList.toggle('dark')
  }, [])

  const filteredApplications = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return applications
    return applications.filter(app => {
      const appDate = new Date(app.applicationDate)
      return appDate >= dateRange.from && appDate <= dateRange.to
    })
  }, [applications, dateRange])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className={`flex-1 space-y-4 p-4 md:p-8 pt-6 ${isDarkMode ? 'dark' : ''}`}>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Loan Approver Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon" onClick={toggleDarkMode}>
            {isDarkMode ? <Sun className="h-[1.2rem] w-[1.2rem]" /> : <Moon className="h-[1.2rem] w-[1.2rem]" />}
            <span className="sr-only">Toggle dark mode</span>
          </Button>
          <DateRangePicker date={dateRange} setDate={setDateRange} />
          <Button variant="outline" onClick={() => handleBatchProcess('approve')} disabled={selectedApplications.length === 0}>
            Approve Selected
          </Button>
          <Button variant="outline" onClick={() => handleBatchProcess('reject')} disabled={selectedApplications.length === 0}>
            Reject Selected
          </Button>
        </div>
      </div>
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="applications">Loan Applications</TabsTrigger>
          <TabsTrigger value="performance">Approver Performance</TabsTrigger>
          <TabsTrigger value="risk-analysis">Risk Analysis</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Applications
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{applications.length}</div>
                <p className="text-xs text-muted-foreground">
                  +{applications.filter(a => new Date(a.applicationDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} this week
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pending Applications
                </CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{applications.filter(a => a.status === 'pending').length}</div>
                <p className="text-xs text-muted-foreground">
                  {((applications.filter(a => a.status === 'pending').length / applications.length) * 100).toFixed(1)}% of total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Loans</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{applications.filter(a => a.status === 'approved').length}</div>
                <p className="text-xs text-muted-foreground">
                  ${applications.filter(a => a.status === 'approved').reduce((sum, app) => sum + app.amountRequested, 0).toLocaleString()} total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rejected Applications</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{applications.filter(a => a.status === 'rejected').length}</div>
                <p className="text-xs text-muted-foreground">
                  {((applications.filter(a => a.status === 'rejected').length / applications.length) * 100).toFixed(1)}% rejection rate
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Loan Application Status</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#fbbf24' : index === 1 ? '#22c55e' : '#ef4444'} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>
                  You have {applications.filter(a => a.status === 'pending').length} applications to review.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[350px]">
                  <div className="space-y-8">
                    {applications.filter(a => a.status === 'pending').map(application => {
                      const user = users.find(u => u.id === application.userId)
                      const loan = loans.find(l => l.id === application.loanId)
                      return (
                        <div className="flex items-center" key={application.id}>
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={user?.avatar} alt={`${user?.firstName} ${user?.lastName}`} />
                            <AvatarFallback>{user?.firstName[0]}{user?.lastName[0]}</AvatarFallback>
                          </Avatar>
                          <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
                            <p className="text-sm text-muted-foreground">
                              {loan?.name} - ${application.amountRequested.toLocaleString()}
                            </p>
                          </div>
                          <div className="ml-auto font-medium">
                            {application.applicationDate}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="applications" className="space-y-4">
          <DataTable columns={columns} data={filteredApplications} />
        </TabsContent>
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approver Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Applications Processed
                      </CardTitle>
                      <FileCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{approverActions.length}</div>
                      <p className="text-xs text-muted-foreground">
                        +{approverActions.filter(a => new Date(a.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)).length} today
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Average Processing Time
                      </CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">2.5 hours</div>
                      <p className="text-xs text-muted-foreground">
                        -30 minutes from last week
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        Approval Rate
                      </CardTitle>
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">68%</div>
                      <p className="text-xs text-muted-foreground">
                        +2% from last month
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle>Actions Over Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={approverActions}>
                        <XAxis dataKey="timestamp" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="applicationId" stroke="#8884d8" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="risk-analysis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Risk Assessment Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={applications}>
                  <XAxis dataKey="applicationDate" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="riskAssessment" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Credit Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={applications}>
                    <XAxis dataKey="creditScore" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="amountRequested" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Risk vs. Loan Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart>
                    <XAxis dataKey="amountRequested" name="Loan Amount" unit="$" />
                    <YAxis dataKey="riskAssessment" name="Risk" unit="%" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Applications" data={applications} fill="#8884d8" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      {selectedApplication && (
        <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
          <DialogContent className="sm:max-w-[725px]">
            <DialogHeader>
              <DialogTitle>Loan Application Details</DialogTitle>
              <DialogDescription>
                Review the application details and make a decision.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="applicant" className="text-right">
                  Applicant
                </Label>
                <div id="applicant" className="col-span-3">
                  {users.find(u => u.id === selectedApplication.userId)?.firstName} {users.find(u => u.id === selectedApplication.userId)?.lastName}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="loan-type" className="text-right">
                  Loan Type
                </Label>
                <div id="loan-type" className="col-span-3">
                  {loans.find(l => l.id === selectedApplication.loanId)?.name}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="amount" className="text-right">
                  Amount
                </Label>
                <div id="amount" className="col-span-3">
                  ${selectedApplication.amountRequested.toLocaleString()}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="period" className="text-right">
                  Period
                </Label>
                <div id="period" className="col-span-3">
                  {selectedApplication.repaymentPeriod} months
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="credit-score" className="text-right">
                  Credit Score
                </Label>
                <div id="credit-score" className="col-span-3">
                  {selectedApplication.creditScore}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="risk-assessment" className="text-right">
                  Risk Assessment
                </Label>
                <div id="risk-assessment" className="col-span-3">
                  <Progress value={(1 - selectedApplication.riskAssessment) * 100} className="w-[60px]" />
                  <span className="ml-2">{(selectedApplication.riskAssessment * 100).toFixed(1)}% risk</span>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="credit-history" className="text-right">
                  Credit History
                </Label>
                <div id="credit-history" className="col-span-3">
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={creditHistory}>
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" stroke="#8884d8" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Status
                </Label>
                <Select defaultValue={selectedApplication.status} onValueChange={(value: 'pending' | 'approved' | 'rejected') => handleStatusChange(selectedApplication.id, value)}>
                  <SelectTrigger id="status" className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={() => setSelectedApplication(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

// Mock API functions
async function fetchApplications(): Promise<LoanApplication[]> {
  // Simulating API call
  await new Promise(resolve => setTimeout(resolve, 1000))
  return [
    { id: 1, userId: 1, loanId: 1, amountRequested: 5000, repaymentPeriod: 12, creditScore: 720, status: 'pending', applicationDate: '2023-05-01', riskAssessment: 0.2 },
    { id: 2, userId: 2, loanId: 2, amountRequested: 10000, repaymentPeriod: 24, creditScore: 800, status: 'approved', applicationDate: '2023-05-02', riskAssessment: 0.1 },
    { id: 3, userId: 3, loanId: 1, amountRequested: 3000, repaymentPeriod: 6, creditScore: 650, status: 'rejected', applicationDate: '2023-05-03', riskAssessment: 0.4 },
    { id: 4, userId: 1, loanId: 2, amountRequested: 15000, repaymentPeriod: 36, creditScore: 750, status: 'pending', applicationDate: '2023-05-04', riskAssessment: 0.15 },
    { id: 5, userId: 2, loanId: 1, amountRequested: 7500, repaymentPeriod: 18, creditScore: 780, status: 'approved', applicationDate: '2023-05-05', riskAssessment: 0.12 },
  ]
}

async function fetchUsers(): Promise<User[]> {
  // Simulating API call
  await new Promise(resolve => setTimeout(resolve, 500))
  return [
    { id: 1, firstName: 'John', lastName: 'Doe', nrcPassportNumber: '123456/78/9', email: 'john@example.com', avatar: '/placeholder.svg?height=32&width=32' },
    { id: 2, firstName: 'Jane', lastName: 'Smith', nrcPassportNumber: '987654/32/1', email: 'jane@example.com', avatar: '/placeholder.svg?height=32&width=32' },
    { id: 3, firstName: 'Bob', lastName: 'Johnson', nrcPassportNumber: '456789/01/2', email: 'bob@example.com', avatar: '/placeholder.svg?height=32&width=32' },
  ]
}

async function fetchLoans(): Promise<Loan[]> {
  // Simulating API call
  await new Promise(resolve => setTimeout(resolve, 500))
  return [
    { id: 1, name: 'Personal Loan', amount: 10000, duration: 12, percentage: 5 },
    { id: 2, name: 'Business Loan', amount: 50000, duration: 36, percentage: 7 },
  ]
}

async function fetchCreditHistory(): Promise<CreditHistory[]> {
  // Simulating API call
  await new Promise(resolve => setTimeout(resolve, 500))
  return [
    { date: '2022-01', score: 680 },
    { date: '2022-04', score: 700 },
    { date: '2022-07', score: 710 },
    { date: '2022-10', score: 730 },
    { date: '2023-01', score: 750 },
    { date: '2023-04', score: 720 },
  ]
}

async function fetchApproverActions(): Promise<ApproverAction[]> {
  // Simulating API call
  await new Promise(resolve => setTimeout(resolve, 500))
  return [
    { id: 1, applicationId: 1, action: 'viewed', timestamp: '2023-05-01T10:00:00Z' },
    { id: 2, applicationId: 2, action: 'approved', timestamp: '2023-05-02T11:30:00Z' },
    { id: 3, applicationId: 3, action: 'rejected', timestamp: '2023-05-03T14:15:00Z' },
    { id: 4, applicationId: 4, action: 'viewed', timestamp: '2023-05-04T09:45:00Z' },
    { id: 5, applicationId: 5, action: 'approved', timestamp: '2023-05-05T16:20:00Z' },
  ]
}