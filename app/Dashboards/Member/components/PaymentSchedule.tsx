'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table'
import { AlertCircle, CalendarIcon, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CreditCard, DollarSign, Download, FileText, MoreHorizontal } from 'lucide-react'
import { BarChart, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, XAxis, YAxis, Bar } from 'recharts'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/use-toast'
import { useUser } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs'
import prisma from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'


// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return user;
}

interface Payment {
  id: string;
  loanName: string;
  dueDate: string;
  amountDue: number;
  principalAmount: number;
  interestAmount: number;
  remainingBalance: number;
  status: string;
  loanId: number;
}

interface Loan {
  id: number;
  categoryId: number;
  name: string;
  amount: number;
  remainingBalance: number;
  amountPaid: number;
  nextPayment: string;
  status: string;
  interestRate: number;
  duration: number;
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

export  default async function PaymentSchedule() {
  // useContext hooks
  const session = useUser()
  const user = await getUserData(session.user);



  // useState hooks
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [isBulkPaymentDialogOpen, setIsBulkPaymentDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [paymentSchedule, setPaymentSchedule] = useState<Payment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddingToCalendar, setIsAddingToCalendar] = useState(false); // Added state for loading indicator

  // Event handlers
  const handlePayment = (payment: Payment) => {
    setSelectedPayment(payment)
    setIsPaymentDialogOpen(true)
  }

  const handleSetReminder = (payment: Payment) => {
    setSelectedPayment(payment)
    setIsReminderDialogOpen(true)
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
  const columns: ColumnDef<Payment>[] = [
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
      header: "Total Payment",
      cell: ({ row }) => <div className="text-right">ZMK {row.getValue<number>("amountDue").toFixed(2)}</div>,
    },
    {
      accessorKey: "principalAmount",
      header: "Principal",
      cell: ({ row }) => <div className="text-right">ZMK {row.getValue<number>("principalAmount").toFixed(2)}</div>,
    },
    {
      accessorKey: "interestAmount",
      header: "Interest",
      cell: ({ row }) => <div className="text-right">ZMK {row.getValue<number>("interestAmount").toFixed(2)}</div>,
    },
    {
      accessorKey: "remainingBalance",
      header: "Balance",
      cell: ({ row }) => <div className="text-right">ZMK {row.getValue<number>("remainingBalance").toFixed(2)}</div>,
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
              {/* <DropdownMenuItem onClick={() => handlePayment(payment)}>
                Make Payment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("View details", payment)}>
                View Details
              </DropdownMenuItem> */}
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
        const response = await fetch('/api/loan-applications', {
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include'
        })
        
        if (!response.ok) {
          throw new Error('Failed to fetch loans')
        }
        
        const data = await response.json()
        console.log('Raw API Response:', data)
        
        // Filter for approved and partially paid loans
        const activeLoans = data.filter((loan: any) => loan.status === 'APPROVED' || loan.status === 'PARTIALLY_PAID')
        console.log('Active Loans:', activeLoans)
        
        // Transform each loan into a standardized format
        const transformedLoans = activeLoans.map((loan: any) => ({
          id: loan.id,
          categoryId: loan.loanId || 0,
          name: loan.loanType || loan.loan?.name || 'Unknown Loan',
          amount: parseFloat(loan.amount) || 0,
          remainingBalance: parseFloat(loan.remainingBalance) || parseFloat(loan.amount) || 0,
          amountPaid: parseFloat(loan.amountPaid) || 0,
          nextPayment: loan.lastPaymentDate || loan.applicationDate || new Date().toISOString(),
          status: loan.status,
          interestRate: loan.loan?.percentage || 0,
          duration: parseInt(loan.duration) || 12 // Default to 12 months if not specified
        }))
        console.log('Transformed Loans:', transformedLoans)
        
        // Generate payment schedule for each loan
        const schedule = transformedLoans.flatMap((loan: Loan) => {
          const startDate = new Date(loan.nextPayment)
          
          // Calculate total amount including interest
          const totalAmount = loan.amount * (1 + (loan.interestRate / 100) * (loan.duration / 12))
          const monthlyPayment = totalAmount / loan.duration
          const remainingPayments = Math.ceil(loan.remainingBalance / monthlyPayment)
          
          return Array.from({ length: remainingPayments }, (_, i) => {
            const dueDate = new Date(startDate)
            dueDate.setMonth(startDate.getMonth() + i)
            
            const principalPayment = monthlyPayment * (loan.amount / totalAmount)
            const interestPayment = monthlyPayment - principalPayment
            
            return {
              id: `${loan.id}-${i}`,
              loanName: loan.name,
              dueDate: dueDate.toISOString().split('T')[0],
              amountDue: i === remainingPayments - 1 ? loan.remainingBalance : monthlyPayment,
              principalAmount: principalPayment,
              interestAmount: interestPayment,
              remainingBalance: Math.max(0, loan.remainingBalance - (i + 1) * monthlyPayment),
              status: i === 0 ? 'Upcoming' : 'Scheduled',
              loanId: loan.id
            }
          })
        })
        console.log('Final Payment Schedule:', schedule)
        setPaymentSchedule(schedule)
      } catch (err: any) {
        console.error('Error fetching loans:', err)
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    if (user?.email) {
      fetchLoans()
    }
  }, [user?.email])

  // useMemo hooks
  const totalDue = useMemo(() => 
    paymentSchedule.reduce((sum, payment) => sum + (payment.status !== 'Paid' ? payment.amountDue : 0), 0), 
    [paymentSchedule]
  )

  const upcomingCount = useMemo(() => 
    paymentSchedule.filter(payment => payment.status === "Upcoming").length, 
    [paymentSchedule]
  )

  const paymentsByLoan = useMemo(() => {
    const grouped = paymentSchedule.reduce((acc: Record<string, number>, payment) => {
      if (!acc[payment.loanName]) {
        acc[payment.loanName] = 0;
      }
      acc[payment.loanName] += payment.amountDue;
      return acc;
    }, {});
    return Object.entries(grouped).map(([name, total]) => ({ name, total }));
  }, [paymentSchedule])

  const confirmPayment = () => {
    if (!selectedPayment) return;
    console.log(`Processing payment of ${selectedPayment.amountDue} for ${selectedPayment.loanName}`)
    setIsPaymentDialogOpen(false)
    const updatedSchedule = paymentSchedule.map(payment => 
      payment.id === selectedPayment.id ? {...payment, status: "Paid"} as Payment : payment
    )
    setPaymentSchedule(updatedSchedule)
  }

  const confirmBulkPayment = () => {
    const selectedPayments = table.getFilteredSelectedRowModel().rows
    console.log(`Processing bulk payment for ${selectedPayments.length} selected payments`)
    setIsBulkPaymentDialogOpen(false)
    const updatedSchedule = paymentSchedule.map(payment => 
      selectedPayments.some(row => row.original.id === payment.id) ? {...payment, status: "Paid"} as Payment : payment
    )
    setPaymentSchedule(updatedSchedule)
    table.toggleAllPageRowsSelected(false)
  }

  const confirmSetReminder = async () => {
    if (!selectedPayment) return;

    setIsAddingToCalendar(true); // Set loading state to true

    try {
      console.log('Starting reminder setup...');
      console.log('Selected payment:', selectedPayment);

      // Check if user has Google account linked
      console.log('Checking Google account...');
      const response = await fetch('/api/auth/check-google-account', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      console.log('Google account check response:', data);
      
      if (!data.hasGoogleAccount) {
        console.log('No Google account found, prompting sign in...');
        toast({
          title: "Google Account Required",
          description: "Please sign in with Google to set calendar reminders",
          action: (
            <Button 
              variant="outline" 
              onClick={() => signIn('google', { 
                callbackUrl: window.location.href,
                scope: 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events'
              })}
            >
              Sign in with Google
            </Button>
          ),
          duration: 5000,
        });
        return;
      }

      console.log('Google account found, creating calendar event...');
      const event = {
        summary: `Loan Payment - ${selectedPayment.loanName}`,
        description: `Payment due: ZMK ${selectedPayment.amountDue.toFixed(2)}\nPrincipal: ZMK ${selectedPayment.principalAmount.toFixed(2)}\nInterest: ZMK ${selectedPayment.interestAmount.toFixed(2)}`,
        start: {
          date: selectedPayment.dueDate,
          timeZone: 'UTC'
        },
        end: {
          date: selectedPayment.dueDate,
          timeZone: 'UTC'
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 60 } // 1 hour before
          ]
        }
      }

      console.log('Calendar event data:', event);
      console.log('Making request to /api/calendar/add-event...');
      
      const calendarResponse = await fetch('/api/calendar/add-event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
        credentials: 'include' // Add this to ensure cookies are sent
      });

      console.log('Calendar API response status:', calendarResponse.status);
      const responseData = await calendarResponse.json();
      console.log('Calendar API response data:', responseData);

      if (!calendarResponse.ok) {
        throw new Error(responseData.error || 'Failed to add calendar event');
      }

      console.log('Calendar event created successfully:', responseData);

      toast({
        title: "Success",
        description: "Payment reminder added to Google Calendar",
        duration: 3000,
      });
    } catch (error: any) {
      console.error('Error setting calendar reminder:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
      });

      if (error.message.includes('sign in with Google again')) {
        toast({
          title: "Authentication Error",
          description: "Please sign out and sign in again with your Google account to refresh your calendar access.",
          variant: "destructive",
          duration: 5000,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to add calendar reminder. Please try again.",
          variant: "destructive",
          duration: 5000,
        });
      }
    } finally {
      setIsAddingToCalendar(false); // Set loading state to false
    }

    setIsReminderDialogOpen(false);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <AlertCircle className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-medium">Error loading payment schedule</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  return (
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
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => {
          // Create CSV headers
          const headers = [
            'Loan Name',
            'Due Date',
            'Total Payment',
            'Principal',
            'Interest',
            'Remaining Balance',
            'Status'
          ]

          // Convert payment schedule to CSV format
          const csvData = paymentSchedule.map(payment => [
            payment.loanName,
            format(new Date(payment.dueDate), "MMM d, yyyy"),
            `ZMK ${payment.amountDue.toFixed(2)}`,
            `ZMK ${payment.principalAmount.toFixed(2)}`,
            `ZMK ${payment.interestAmount.toFixed(2)}`,
            `ZMK ${payment.remainingBalance.toFixed(2)}`,
            payment.status
          ])

          // Combine headers and data
          const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.join(','))
          ].join('\n')

          // Create blob and download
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
                value={selectedPayment ? `ZMK ${selectedPayment.amountDue.toFixed(2)}` : ""}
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
                value={`ZMK ${table.getFilteredSelectedRowModel().rows.reduce((sum, row) => sum + row.original.amountDue, 0).toFixed(2)}`}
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
      <DialogTitle>Set Payment Reminder</DialogTitle>
      <DialogDescription>
        Add a reminder to your Google Calendar for the upcoming payment
      </DialogDescription>
    </DialogHeader>
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="payment-details" className="text-right">
          Payment Details
        </Label>
        <div className="col-span-3">
          <p className="font-medium">{selectedPayment?.loanName}</p>
          <p className="text-sm text-muted-foreground">
            Due: {selectedPayment ? format(new Date(selectedPayment.dueDate), "MMM d, yyyy") : ""}
          </p>
          <p className="text-sm text-muted-foreground">
            Amount: ZMK {selectedPayment?.amountDue.toFixed(2)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="reminder-type" className="text-right">
          Reminder Type
        </Label>
        <div className="col-span-3 space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox id="reminder-email" defaultChecked />
            <Label htmlFor="reminder-email">Email notification (1 day before)</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="reminder-popup" defaultChecked />
            <Label htmlFor="reminder-popup">Calendar popup (1 hour before)</Label>
          </div>
        </div>
      </div>
    </div>
    <DialogFooter>
      <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)} disabled={isAddingToCalendar}>
        Cancel
      </Button>
      <Button onClick={confirmSetReminder} className="gap-2" disabled={isAddingToCalendar}>
        {isAddingToCalendar ? (
          <>
            <AlertCircle className="h-4 w-4 animate-spin" />
            Adding to Calendar...
          </>
        ) : (
          <>
            <CalendarIcon className="h-4 w-4" />
            Add to Google Calendar
          </>
        )}
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
    </Card>
  )
}

