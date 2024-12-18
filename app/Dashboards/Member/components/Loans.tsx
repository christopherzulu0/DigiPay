'use client'

import React, { useMemo, useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table'
import { AlertCircle, CalendarIcon, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CreditCard, DollarSign, Download, FileText, MoreHorizontal, TrendingUp, Loader2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Sector } from 'recharts'

import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { useSession } from 'next-auth/react'



interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  table: any;
}

function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})


  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <div className="w-full">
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
      <div className="flex items-center justify-end space-x-2 py-4">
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
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}


const mockPaymentSchedule = [
  { id: 1, loanName: "Personal Loan", dueDate: "2024-03-15", amountDue: 250.00, status: "Upcoming", loanId: 1 },
  { id: 2, loanName: "Business Loan", dueDate: "2024-03-20", amountDue: 500.00, status: "Upcoming", loanId: 2 },
  { id: 3, loanName: "Home Improvement Loan", dueDate: "2024-04-01", amountDue: 750.00, status: "Scheduled", loanId: 3 },
  { id: 4, loanName: "Personal Loan", dueDate: "2024-04-15", amountDue: 250.00, status: "Scheduled", loanId: 1 },
  { id: 5, loanName: "Business Loan", dueDate: "2024-04-20", amountDue: 500.00, status: "Scheduled", loanId: 2 },
  { id: 6, loanName: "Home Improvement Loan", dueDate: "2024-05-01", amountDue: 750.00, status: "Scheduled", loanId: 3 },
  { id: 7, loanName: "Personal Loan", dueDate: "2024-05-15", amountDue: 250.00, status: "Scheduled", loanId: 1 },
  { id: 8, loanName: "Business Loan", dueDate: "2024-05-20", amountDue: 500.00, status: "Scheduled", loanId: 2 },
  { id: 9, loanName: "Home Improvement Loan", dueDate: "2024-06-01", amountDue: 750.00, status: "Scheduled", loanId: 3 },
]


const mockLoans = [
  { id: 1, categoryId: 1, name: "Personal Loan", amount: 5000, remainingBalance: 3500, nextPayment: "2024-03-15", status: "Active", interestRate: 5.5, duration: 24 },
  { id: 2, categoryId: 2, name: "Business Loan", amount: 10000, remainingBalance: 8000, nextPayment: "2024-03-20", status: "Active", interestRate: 6.0, duration: 36 },
  { id: 3, categoryId: 3, name: "Home Improvement Loan", amount: 15000, remainingBalance: 12000, nextPayment: "2024-04-01", status: "Pending Approval", interestRate: 4.5, duration: 48 },
]

const loanComparison = [
  { name: 'Personal Loan', interestRate: 5.5, amount: 5000 },
  { name: 'Business Loan', interestRate: 6.0, amount: 10000 },
  { name: 'Home Improvement', interestRate: 4.5, amount: 15000 },
]




const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export default function Loans() {
  // useContext hooks
  const { data: session } = useSession()

  // useState hooks
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [isBulkPaymentDialogOpen, setIsBulkPaymentDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [loanAmount, setLoanAmount] = useState(5000)
  const [loanTerm, setLoanTerm] = useState(12)
  const [interestRate, setInterestRate] = useState(5)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [paymentSchedule, setPaymentSchedule] = useState([])
  const [isAutoPayEnabled, setIsAutoPayEnabled] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loans, setLoans] = useState([])
  const [error, setError] = useState(null)

  // Event handlers
  const handlePayment = (payment) => {
    setSelectedPayment(payment)
    setIsPaymentDialogOpen(true)
  }

  const handleSetReminder = (payment) => {
    setSelectedPayment(payment)
    setIsReminderDialogOpen(true)
  }

  const handleMakePayment = (loanId) => {
    setSelectedLoan(loans.find(loan => loan.id === loanId))
    setIsPaymentDialogOpen(true)
  }

  const handleBulkPayment = () => {
    const selectedPayments = table.getFilteredSelectedRowModel().rows
    if (selectedPayments.length > 0) {
      setIsBulkPaymentDialogOpen(true)
    } else {
      alert("Please select at least one payment to process.")
    }
  }

  // Table columns definition
  const columns: ColumnDef<any>[] = [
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
      accessorKey: "loanName",
      header: "Loan",
      cell: ({ row }) => <div className="font-medium">{row.getValue("loanName")}</div>,
    },
    {
      accessorKey: "dueDate",
      header: "Due Date",
      cell: ({ row }) => format(new Date(row.getValue("dueDate")), "MMM d, yyyy"),
    },
    {
      accessorKey: "amountDue",
      header: "Amount",
      cell: ({ row }) => <div className="text-right">ZMK {row.getValue<number>("amountDue").toFixed(2)}</div>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <Badge variant={status === "Paid" ? "success" : status === "Upcoming" ? "destructive" : "secondary"}>
            {status}
          </Badge>
        )
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const payment = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handlePayment(payment)}>
                Make Payment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("View details", payment)}>
                View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSetReminder(payment)}>
                Set Reminder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  // useReactTable hook
  const table = useReactTable({
    data: paymentSchedule,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  // useEffect hooks
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/loans')
        if (!response.ok) {
          throw new Error('Failed to fetch loans')
        }
        const data = await response.json()
        
        const transformedLoans = data.map(loan => ({
          id: loan.id,
          categoryId: loan.loan?.id || 0,
          name: loan.loan?.name || 'Unknown Loan',
          amount: loan.amount || 0,
          remainingBalance: loan.amount || 0,
          nextPayment: loan.applicationDate ? new Date(loan.applicationDate).toISOString().split('T')[0] : '',
          status: loan.status,
          interestRate: loan.loan?.percentage || 0,
          duration: loan.duration || 0
        }))
        
        setLoans(transformedLoans)
        
        const schedule = transformedLoans.flatMap((loan) => 
          Array.from({ length: loan.duration }, (_, i) => ({
            id: `${loan.id}-${i}`,
            loanName: loan.name,
            dueDate: new Date(new Date().setMonth(new Date().getMonth() + i + 1)).toISOString().split('T')[0],
            amountDue: loan.amount / loan.duration,
            status: i === 0 ? 'Upcoming' : 'Scheduled',
            loanId: loan.id
          }))
        )
        
        setPaymentSchedule(schedule)
      } catch (err) {
        console.error('Error fetching loans:', err)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (session?.user) {
      fetchLoans()
    }
  }, [session])

  // useMemo hooks
  const totalDue = useMemo(() => 
    paymentSchedule.reduce((sum, payment) => sum + payment.amountDue, 0), 
    [paymentSchedule]
  )

  const upcomingCount = useMemo(() => 
    paymentSchedule.filter(payment => payment.status === "Upcoming").length, 
    [paymentSchedule]
  )

  const loanDistribution = useMemo(() => 
    loans.map(loan => ({
      name: loan.name,
      value: loan.amount
    })), 
    [loans]
  )

  const loanComparison = useMemo(() => 
    loans.map(loan => ({
      name: loan.name,
      interestRate: loan.interestRate,
      amount: loan.amount
    })), 
    [loans]
  )

  const paymentsByLoan = useMemo(() => {
    const grouped = paymentSchedule.reduce((acc, payment) => {
      if (!acc[payment.loanName]) {
        acc[payment.loanName] = 0;
      }
      acc[payment.loanName] += payment.amountDue;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(grouped).map(([name, total]) => ({ name, total }));
  }, [paymentSchedule])

  // Loading and error states
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-medium">Error loading loans</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  const confirmPayment = () => {
    console.log(`Processing payment of ${selectedPayment.amountDue} for ${selectedPayment.loanName}`)
    setIsPaymentDialogOpen(false)
    const updatedSchedule = paymentSchedule.map(payment => 
      payment.id === selectedPayment.id ? {...payment, status: "Paid"} : payment
    )
    setPaymentSchedule(updatedSchedule)
  }

  const confirmBulkPayment = () => {
    const selectedPayments = table.getFilteredSelectedRowModel().rows
    console.log(`Processing bulk payment for ${selectedPayments.length} selected payments`)
    setIsBulkPaymentDialogOpen(false)
    const updatedSchedule = paymentSchedule.map(payment => 
      selectedPayments.some(row => row.original.id === payment.id) ? {...payment, status: "Paid"} : payment
    )
    setPaymentSchedule(updatedSchedule)
    table.toggleAllPageRowsSelected(false)
  }

  const confirmSetReminder = () => {
    console.log(`Setting reminder for payment of ${selectedPayment.amountDue} for ${selectedPayment.loanName}`)
    setIsReminderDialogOpen(false)
  }


  const submitPayment = () => {
    // Here you would typically make an API call to process the payment
    console.log(`Processing payment of $${paymentAmount} for loan ${selectedLoan.id}`)
    setIsPaymentDialogOpen(false)
    setPaymentAmount(0)
  }

  const toggleAutoPay = (loanId) => {
    setIsAutoPayEnabled(!isAutoPayEnabled)
    // Here you would typically make an API call to update the auto-pay settings
    console.log(`Auto-pay ${isAutoPayEnabled ? 'enabled' : 'disabled'} for loan ${loanId}`)
  }



  return (
   <>
      
      <TabsContent value="loans" className="space-y-6">
            <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Payment Schedule</CardTitle>
        <CardDescription>Manage and track your upcoming loan payments</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="table" className="space-y-4">
          <TabsList>
            <TabsTrigger value="table">Table View</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>
          <TabsContent value="table" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-1 items-center space-x-2">
                <Input
                  placeholder="Filter loans..."
                  value={(table.getColumn("loanName")?.getFilterValue() as string) ?? ""}
                  onChange={(event) =>
                    table.getColumn("loanName")?.setFilterValue(event.target.value)
                  }
                  className="max-w-sm"
                
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="ml-auto">
                      Columns <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {table
                      .getAllColumns()
                      .filter(
                        (column) =>
                          typeof column.accessorFn !== "undefined" && column.getCanHide()
                      )
                      .map((column) => {
                        return (
                          <DropdownMenuCheckboxItem
                            key={column.id}
                            className="capitalize"
                            checked={column.getIsVisible()}
                            onCheckedChange={(value) => column.toggleVisibility(!!value)}
                          >
                            {column.id}
                          </DropdownMenuCheckboxItem>
                        )
                      })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" onClick={handleBulkPayment}>
                  Pay Selected
                </Button>
                <Button variant="outline" onClick={() => setIsReminderDialogOpen(true)}>
                  Set Reminders
                </Button>
              </div>
            </div>
            <DataTable columns={columns} data={paymentSchedule} />
          </TabsContent>
          <TabsContent value="summary" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Due
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold"> ZMK {totalDue.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">
                    +2.1% from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Upcoming Payments
                  </CardTitle>
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{upcomingCount}</div>
                  <p className="text-xs text-muted-foreground">
                    -3 from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Payment Progress
                  </CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">68%</div>
                  <Progress value={68} className="mt-2" />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Payments by Loan</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <TooltipProvider>
                  <BarChart data={paymentsByLoan}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="total" fill="#8884d8" />
                  </BarChart>
                  </TooltipProvider>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Schedule
        </Button>
        <Button variant="default">
          <CreditCard className="mr-2 h-4 w-4" />
          Set Up Auto-Pay
        </Button>
      </CardFooter>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
            <DialogDescription>
              Confirm the payment details for {selectedPayment?.loanName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-amount" className="text-right">
                Amount
              </Label>
              <Input
                id="payment-amount"
                type="text"
                value={selectedPayment ? ` ZMK ${selectedPayment.amountDue.toFixed(2)}` : ""}
                className="col-span-3"
                readOnly
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-date" className="text-right">
                Due Date
              </Label>
              <Input
                id="payment-date"
                type="text"
                value={selectedPayment ? format(new Date(selectedPayment.dueDate), "MMM d, yyyy") : ""}
                className="col-span-3"
                readOnly
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-method" className="text-right">
                Payment Method
              </Label>
              <Select defaultValue="bank">
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="card">Credit Card</SelectItem>
                  <SelectItem value="mobile">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="terms" />
              <Label htmlFor="terms">I agree to the terms and conditions</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmPayment}>Confirm Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isBulkPaymentDialogOpen} onOpenChange={setIsBulkPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Bulk Payment</DialogTitle>
            <DialogDescription>
              Confirm the bulk payment for selected loans
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="bulk-payment-amount" className="text-right">
                Total Amount
              </Label>
              <Input
                id="bulk-payment-amount"
                type="text"
                value={` ZMK ${table.getFilteredSelectedRowModel().rows.reduce((sum, row) => sum + row.original.amountDue, 0).toFixed(2)}`}
                className="col-span-3"
                readOnly
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="bulk-payment-method" className="text-right">
                Payment Method
              </Label>
              <Select defaultValue="bank">
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="card">Credit Card</SelectItem>
                  <SelectItem value="mobile">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="bulk-terms" />
              <Label htmlFor="bulk-terms">I agree to the terms and conditions</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmBulkPayment}>Confirm Bulk Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Set Reminder</DialogTitle>
            <DialogDescription>
              Set a reminder for your upcoming payment
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reminder-date" className="text-right">
                Reminder Date
              </Label>
              <Input
                id="reminder-date"
                type="date"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reminder-method" className="text-right">
                Reminder Method
              </Label>
              <Select defaultValue="email">
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select reminder method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="push">Push Notification</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSetReminder}>Set Reminder</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loans.map((loan) => (
          <Card key={loan.id} className="relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{loan.name}</CardTitle>
                {loan.trend}
              </div>
              <CardDescription>Loan ID: {loan.id}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mt-2 flex justify-between items-baseline">
                <div className="text-2xl font-bold"> ZMK {loan.amount.toFixed(2)}</div>
                <Badge variant={loan.status === 'Active' ? 'default' : 'secondary'}>
                  {loan.status}
                </Badge>
              </div>
              <Progress 
                value={(loan.amount - loan.remainingBalance) / loan.amount * 100} 
                className="mt-4"
              />
              <div className="mt-2 text-sm text-muted-foreground">
              ZMK {loan.remainingBalance.toFixed(2)} remaining
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="font-medium">Next Payment</Label>
                  <div className="mt-1 flex items-center">
                    <CalendarIcon className="mr-1 h-4 w-4 opacity-70" />{loan.nextPayment}
                  </div>
                </div>
                <div>
                  <Label className="font-medium">Interest Rate</Label>
                  <div className="mt-1 flex items-center">
                    <TrendingUp className="mr-1 h-4 w-4 opacity-70" />{loan.interestRate}%
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between pt-4">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm" onClick={() => console.log(`View details for loan ${loan.id}`)}>
                      <FileText className="mr-2 h-4 w-4" />
                      Details
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View full loan details and history</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="default" size="sm" onClick={() => handleMakePayment(loan.id)}>
                      <DollarSign className="mr-2 h-4 w-4" />
                      Pay Now
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Make a payment on this loan</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardFooter>
            <div className="absolute top-2 right-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Switch
                      id={`autopay-${loan.id}`}
                      checked={isAutoPayEnabled}
                      onCheckedChange={() => toggleAutoPay(loan.id)}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isAutoPayEnabled ? 'Disable' : 'Enable'} auto-pay for this loan</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Loan Comparison</CardTitle>
            <CardDescription>Compare your current loans</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={loanComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                <RechartsTooltip />
                <Bar yAxisId="left" dataKey="amount" fill="#8884d8" name="Loan Amount" />
                <Bar yAxisId="right" dataKey="interestRate" fill="#82ca9d" name="Interest Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Loan Distribution</CardTitle>
            <CardDescription>Breakdown of your loans by amount</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={loanDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {loanDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {loanDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center">
                  <div className="w-3 h-3 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm">{entry.name}: ${entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Make a Payment</DialogTitle>
            <DialogDescription>
              Enter the amount you want to pay for {selectedLoan?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-amount" className="text-right">
                Amount
              </Label>
              <Input
                id="payment-amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-date" className="text-right">
                Payment Date
              </Label>
              <Input
                id="payment-date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="payment-method" className="text-right">
                Payment Method
              </Label>
              <Select defaultValue="bank">
                
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="card">Credit Card</SelectItem>
                  <SelectItem value="mobile">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitPayment}>Confirm Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TabsContent>  
   </>
  )
}
