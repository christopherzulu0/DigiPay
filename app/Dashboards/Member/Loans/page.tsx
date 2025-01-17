'use client'

import React, { useMemo, useState } from 'react'
import { useLoans } from '@/hooks/useLoans'
import { useSubmitPayment } from '@/hooks/useSubmitPayment'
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
import { toast } from '@/hooks/use-toast'
import { useUser } from '@clerk/nextjs'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/react-query'
import BottomNavigation from '../components/BottomNavigation'
import ContributionSummary from '../components/ContributionSummary'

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
      <div className="w-full ">
        <div className="rounded-md border ">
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

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

function Loan() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [isBulkPaymentDialogOpen, setIsBulkPaymentDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [selectedPayment, setSelectedPayment] = useState<PaymentScheduleItem | null>(null)
  const [isAutoPayEnabled, setIsAutoPayEnabled] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER')

  const { user } = useUser()
  const { data: loans, isLoading, error } = useLoans()
  const { mutate: submitPayment, isLoading: isSubmittingPayment } = useSubmitPayment()

  const paymentSchedule = useMemo(() => {
    if (!loans) return []
    return loans.flatMap((loan) => {
      const totalAmount = loan.amount * (1 + (loan.interestRate / 100) * (loan.duration / 12))
      const monthlyPayment = totalAmount / loan.duration
      const remainingPayments = Math.ceil(loan.remainingBalance / monthlyPayment)

      return Array.from({ length: remainingPayments }, (_, i) => ({
        id: `${loan.id}-${i}`,
        loanName: loan.name,
        dueDate: new Date(new Date().setMonth(new Date().getMonth() + i + 1)).toISOString().split('T')[0],
        amountDue: i === remainingPayments - 1 ? loan.remainingBalance : monthlyPayment,
        status: i === 0 ? 'Upcoming' : 'Scheduled',
        loanId: loan.id
      }))
    })
  }, [loans])

  const handlePayment = (payment) => {
    setSelectedPayment(payment)
    setIsPaymentDialogOpen(true)
  }

  const handleSetReminder = async (payment) => {
    setSelectedPayment(payment)
    try {
      const response = await fetch('/api/calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: `Payment Reminder: ${payment.loanName}`,
          description: `Payment of ZMK ${payment.amountDue.toFixed(2)} due`,
          start: {
            dateTime: new Date(payment.dueDate).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: new Date(new Date(payment.dueDate).getTime() + 30 * 60000).toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          reminders: {
            useDefault: false,
            overrides: [
              { method: 'email', minutes: 24 * 60 },
              { method: 'popup', minutes: 30 },
            ],
          },
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to set reminder')
      }

      const result = await response.json()
      console.log('Reminder set successfully:', result)
      toast({
        title: "Reminder Set",
        description: "Your payment reminder has been added to your Google Calendar.",
      })
    } catch (error) {
      console.error('Error setting reminder:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to set reminder. Please try again.",
        variant: "destructive",
      })
    }
    setIsReminderDialogOpen(false)
  }

  const handleBulkPayment = () => {
    const selectedPayments = table.getFilteredSelectedRowModel().rows
    if (selectedPayments.length > 0) {
      setIsBulkPaymentDialogOpen(true)
    } else {
      toast({
        title: "No Payments Selected",
        description: "Please select at least one payment to process.",
        variant: "destructive",
      })
    }
  }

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
                <DropdownMenuItem disabled onClick={() => handlePayment(payment)}>
                  Make Payment
                </DropdownMenuItem>
                <DropdownMenuItem disabled onClick={() => console.log("View details", payment)}>
                  View Details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled onClick={() => handleSetReminder(payment)}>
                  Set Reminder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        )
      },
    },
  ]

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

  const totalDue = useMemo(() =>
          paymentSchedule.reduce((sum, payment) => sum + (payment.status !== 'Paid' ? payment.amountDue : 0), 0),
      [paymentSchedule]
  )

  const upcomingCount = useMemo(() =>
          paymentSchedule.filter(payment => payment.status === "Upcoming").length,
      [paymentSchedule]
  )

  const loanDistribution = useMemo(() =>
          loans ? loans.map(loan => ({
            name: loan.name,
            value: loan.amount
          })) : [],
      [loans]
  )

  const loanComparison = useMemo(() =>
          loans ? loans.map(loan => ({
            name: loan.name,
            interestRate: loan.interestRate,
            amount: loan.amount
          })) : [],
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

  const handleMakePayment = (loanId: number) => {
    setSelectedLoan(loans?.find(loan => loan.id === loanId) || null)
    setIsPaymentDialogOpen(true)
  }

  const confirmPayment = () => {
    if (!selectedLoan || !paymentAmount) {
      toast({
        title: "Error",
        description: "Please select a loan and enter a payment amount",
        variant: "destructive",
      })
      return
    }

    if (paymentAmount <= 0 || paymentAmount > selectedLoan.remainingBalance) {
      toast({
        title: "Error",
        description: "Invalid payment amount",
        variant: "destructive",
      })
      return
    }

    submitPayment(
        {
          loanId: selectedLoan.id,
          amount: paymentAmount,
          paymentMethod: paymentMethod,
        },
        {
          onSuccess: (data) => {
            toast({
              title: "Payment Successful",
              description: `Your payment of ZMK ${paymentAmount.toFixed(2)} has been processed successfully. Remaining balance: ZMK ${data.remainingBalance.toFixed(2)}`,
              variant: "default",
              className: "bg-green-500 text-white",
            })
            setIsPaymentDialogOpen(false)
            setPaymentAmount(0)
            setSelectedLoan(null)
          },
          onError: (error) => {
            toast({
              title: "Payment Failed",
              description: error instanceof Error ? error.message : "Failed to process payment. Please try again.",
              variant: "destructive",
            })
          }
        }
    )
  }

  const toggleAutoPay = (loanId) => {
    setIsAutoPayEnabled(!isAutoPayEnabled)
    console.log(`Auto-pay ${isAutoPayEnabled ? 'enabled' : 'disabled'} for loan ${loanId}`)
    toast({
      title: `Auto-pay ${isAutoPayEnabled ? 'Enabled' : 'Disabled'}`,
      description: `Auto-pay has been ${isAutoPayEnabled ? 'enabled' : 'disabled'} for loan ${loanId}`,
    })
  }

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
            <p className="text-sm text-muted-foreground">{error.message}</p>
          </div>
        </div>
    )
  }

  return (
      <>
       
          <Card className="w-full mb-6">
            <CardHeader className="flex flex-col space-y-1.5 p-4 sm:p-6">
              <CardTitle className="text-xl sm:text-2xl font-bold">Payment Schedule</CardTitle>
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
                    <div className="flex flex-1 items-center space-x-2 flex-wrap gap-2">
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
                    <div className="flex items-center space-x-2 flex-wrap gap-2 mt-2 sm:mt-0">
                      {/* <Button variant="outline" onClick={handleBulkPayment}>
                        Pay Selected
                      </Button> */}
                      <Button  disabled variant="outline" onClick={() => setIsReminderDialogOpen(true)}>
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
                        <div className="text-2xl font-bold">ZMK {totalDue.toFixed(2)}</div>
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
                        <BarChart data={paymentsByLoan}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <RechartsTooltip />
                          <Bar dataKey="total" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row justify-between gap-2 p-4 sm:p-6">
              <Button variant="outline" onClick={() => {
                const headers = [
                  'Loan Name',
                  'Due Date',
                  'Total Payment',
                  'Status'
                ]

                const csvData = paymentSchedule.map(payment => [
                  payment.loanName,
                  format(new Date(payment.dueDate), "MMM d, yyyy"),
                  `ZMK ${payment.amountDue.toFixed(2)}`,
                  payment.status
                ])

                const csvContent = [
                  headers.join(','),
                  ...csvData.map(row => row.join(','))
                ].join('\n')

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                const link = document.createElement('a')
                const url = URL.createObjectURL(blob)
                link.setAttribute('href', url)
                link.setAttribute('download', `payment_schedule_${format(new Date(), 'yyyy-MM-dd')}.csv`)
                link.style.visibility = 'hidden'
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
              }}>
                <Download className="mr-2 h-4 w-4" />
                Download Schedule
              </Button>
              <Button variant="default">
                <CreditCard className="mr-2 h-4 w-4" />
                Set Up Auto-Pay
              </Button>
            </CardFooter>
          </Card>

          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            {loans?.map((loan) => (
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

          <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 mb-20">
            <Card className="w-full">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl">Loan Comparison</CardTitle>
                <CardDescription>Compare your current loans</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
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
                </div>
              </CardContent>
            </Card>

            <Card className="w-full">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl">Loan Distribution</CardTitle>
                <CardDescription>Breakdown of your loans by amount</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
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
                </div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {loanDistribution.map((entry, index) => (
                      <div key={entry.name} className="flex items-center">
                        <div className="w-3 h-3 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-sm">{entry.name}: ZMK {entry.value}</span>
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
                      onChange={(e) => {
                        const value = parseFloat(e.target.value)
                        if (!isNaN(value) && value >= 0) {
                          setPaymentAmount(value)
                        }
                      }}
                      className="col-span-3"
                      placeholder="Enter amount"
                      min="0"
                      step="0.01"
                      required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="payment-method" className="text-right">
                    Payment Method
                  </Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                      <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                      <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {selectedLoan && (
                    <div className="col-span-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Loan Amount:</span>
                        <span>ZMK {selectedLoan.amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Current Remaining Balance:</span>
                        <span>ZMK {selectedLoan.remainingBalance.toFixed(2)}</span>
                      </div>
                      {paymentAmount > 0 && (
                          <div className="flex justify-between text-sm font-medium">
                            <span>New Balance After Payment:</span>
                            <span>ZMK {Math.max(0, selectedLoan.remainingBalance - paymentAmount).toFixed(2)}</span>
                          </div>
                      )}
                    </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsPaymentDialogOpen(false)
                  setPaymentAmount(0)
                  setSelectedLoan(null)
                }}>
                  Cancel
                </Button>
                <Button
                    onClick={confirmPayment}
                    disabled={isSubmittingPayment || !paymentAmount || (selectedLoan && paymentAmount > selectedLoan.remainingBalance)}
                >
                  {isSubmittingPayment ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                  ) : (
                      'Confirm Payment'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
       
      </>
  )
}


export default function Loans() {
  return (
   <>
    <QueryClientProvider client={queryClient}>
      <div className='flex flex-col min-h-screen px-4 sm:px-6 lg:px-8'>
        <div className="w-full max-w-7xl mx-auto space-y-6 py-6">
          <Loan />
        </div>
      </div>
    </QueryClientProvider>
   </>
  )
}
