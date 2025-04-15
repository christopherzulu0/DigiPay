"use client"

import { useMemo, useState, useEffect } from "react"
import { useLoans } from "@/hooks/useLoans"
import { useSubmitPayment } from "@/hooks/useSubmitPayment"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table"
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  MoreHorizontal,
  TrendingUp,
  Loader2,
  Clock,
  Bell,
  ChevronUp,
  Info,
  Wallet,
  BarChart3,
  PieChartIcon,
  Search,
  ArrowUpDown,
  Calendar,
  Percent,
  RefreshCw,
} from "lucide-react"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  Area,
  AreaChart,
} from "recharts"
import { format, addMonths } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { useUser } from "@clerk/nextjs"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/react-query"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { useMobile } from "../hooks/use-mobile"

// Add this after all imports

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

function DataTable<TData, TValue>({ columns, data }: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const isMobile = useMobile()

  // Set default column visibility for mobile
  useEffect(() => {
    if (isMobile) {
      setColumnVisibility({
        select: false,
        loanName: true,
        dueDate: true,
        amountDue: true,
        status: true,
        actions: true,
      })
    } else {
      setColumnVisibility({
        select: true,
        loanName: true,
        dueDate: true,
        amountDue: true,
        status: true,
        actions: true,
      })
    }
  }, [isMobile])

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
    initialState: {
      pagination: {
        pageSize: isMobile ? 5 : 10,
      },
    },
  })

  return (
    <div className="w-full">
      <div className="rounded-md border bg-card overflow-hidden">
        <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: "touch" }}>
          <Table className="min-w-full table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        className="whitespace-nowrap bg-muted/50 font-semibold text-xs sm:text-sm p-2 sm:p-4"
                        style={{ width: isMobile && header.id === "actions" ? "40px" : undefined }}
                      >
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className="hover:bg-muted/30">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className="whitespace-nowrap text-xs sm:text-sm p-2 sm:p-4"
                        style={{ width: isMobile && cell.column.id === "actions" ? "40px" : undefined }}
                      >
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
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 py-3 sm:py-4">
        <div className="text-sm text-muted-foreground w-full sm:w-auto text-center sm:text-left">
          {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s)
          selected.
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-9 w-9 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-9 w-9 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

const COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"]

interface PaymentScheduleItem {
  id: string
  loanName: string
  dueDate: string
  amountDue: number
  status: string
  loanId: number
}

interface Loan {
  id: number
  categoryId: number
  name: string
  amount: number
  remainingBalance: number
  amountPaid: number
  nextPayment: string
  status: string
  interestRate: number
  duration: number
  isPaid: boolean
}

// Update the LoanType to extend from Loan
interface LoanType extends Loan {}

interface PaymentData {
  loanId: number
  amount: number
  paymentMethod: string
}

// Add this helper function at the top level
const calculateNextPaymentDate = (loan: any) => {
  let baseDate = new Date()
  try {
    if (loan.lastPaymentDate) {
      baseDate = new Date(loan.lastPaymentDate)
    } else if (loan.approvedAt) {
      baseDate = new Date(loan.approvedAt)
    }
    const nextPaymentDate = new Date(baseDate)
    nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1)
    return nextPaymentDate
  } catch (error) {
    console.error("Error calculating next payment date:", error)
    return baseDate
  }
}

function LoanComponent() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    select: false,
    actions: true,
    loanName: true,
    dueDate: true,
    amountDue: true,
    status: true,
  })
  const [rowSelection, setRowSelection] = useState({})
  const [isBulkPaymentDialogOpen, setIsBulkPaymentDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [selectedPayment, setSelectedPayment] = useState<PaymentScheduleItem | null>(null)
  const [isAutoPayEnabled, setIsAutoPayEnabled] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<LoanType | null>(null)
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER")
  const [activeTab, setActiveTab] = useState("table")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null])
  const [isRefreshing, setIsRefreshing] = useState(false)
  const isMobile = useMobile()

  const { user } = useUser()
  const { data: loans, isLoading, error, refetch } = useLoans()
  const { mutate: submitPayment, isPending: submittingPayment } = useSubmitPayment()

  const paymentSchedule = useMemo(() => {
    // Add extensive debugging
    console.log("Loans data:", loans)

    // Return empty array if loans is not valid
    if (!loans) {
      console.log("No loans data available")
      return []
    }

    // Ensure loans is an array
    if (!Array.isArray(loans)) {
      console.log("Loans is not an array:", typeof loans)
      return []
    }

    console.log("Loans length:", loans.length)

    // Create a safe copy of the loans array to avoid any potential issues
    const safeLoans = [...loans].filter((loan) => {
      // Validate each loan object
      if (!loan || typeof loan !== "object") {
        console.log("Invalid loan object:", loan)
        return false
      }

      // Check if loan has required properties
      if (
        typeof loan.id === "undefined" ||
        typeof loan.name === "undefined" ||
        typeof loan.remainingBalance === "undefined" ||
        typeof loan.amount === "undefined" ||
        typeof loan.duration === "undefined"
      ) {
        console.log("Loan missing required properties:", loan)
        return false
      }

      // Only include loans that are not fully paid
      if (loan.remainingBalance <= 0) {
        console.log("Loan fully paid, skipping:", loan.id)
        return false
      }

      return true
    })

    console.log("Safe loans length:", safeLoans.length)

    // Create payment schedule items manually
    const result = []

    for (let i = 0; i < safeLoans.length; i++) {
      try {
        const loan = safeLoans[i]
        console.log("Processing loan:", loan.id)

        // Calculate next payment date safely
        let nextPaymentDate
        try {
          nextPaymentDate = calculateNextPaymentDate(loan)
        } catch (dateError) {
          console.error("Error calculating next payment date:", dateError)
          nextPaymentDate = new Date()
        }

        // Calculate monthly payment safely
        const amount = Number(loan.amount) || 0
        const duration = Number(loan.duration) || 1 // Avoid division by zero
        const monthlyPayment = amount / duration

        // Create payment schedule item
        const paymentItem = {
          id: `${loan.id}-next`,
          loanName: loan.name || "Unknown Loan",
          dueDate: nextPaymentDate.toISOString(),
          amountDue: Math.min(loan.remainingBalance, monthlyPayment),
          status: "Upcoming",
          loanId: loan.id,
        }

        console.log("Created payment item:", paymentItem)
        result.push(paymentItem)
      } catch (error) {
        console.error("Error processing loan at index", i, error)
        // Continue to next loan
      }
    }

    console.log("Final payment schedule length:", result.length)
    return result
  }, [loans])

  // Filter payment schedule based on status and date range
  const filteredPaymentSchedule = useMemo(() => {
    let filtered = paymentSchedule

    if (statusFilter) {
      filtered = filtered.filter((payment) => payment.status === statusFilter)
    }

    if (dateRange[0] && dateRange[1]) {
      filtered = filtered.filter((payment) => {
        const paymentDate = new Date(payment.dueDate)
        return paymentDate >= dateRange[0]! && paymentDate <= dateRange[1]!
      })
    }

    return filtered
  }, [paymentSchedule, statusFilter, dateRange])

  const handlePayment = (payment: PaymentScheduleItem) => {
    setSelectedPayment(payment)
    setPaymentAmount(payment.amountDue)

    // Find the loan associated with this payment
    const loan = loans?.find((loan) => loan.id === payment.loanId)
    if (loan) {
      setSelectedLoan(loan as LoanType)
    }

    setIsPaymentDialogOpen(true)
  }

  const handleSetReminder = async (payment: PaymentScheduleItem) => {
    setSelectedPayment(payment)
    try {
      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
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
              { method: "email", minutes: 24 * 60 },
              { method: "popup", minutes: 30 },
            ],
          },
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to set reminder")
      }

      const result = await response.json()
      console.log("Reminder set successfully:", result)
      toast({
        title: "Reminder Set",
        description: "Your payment reminder has been added to your Google Calendar.",
      })
    } catch (err) {
      console.error("Error setting reminder:", err)
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to set reminder. Please try again.",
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

  const refreshData = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast({
        title: "Data Refreshed",
        description: "Your loan information has been updated.",
      })
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Could not refresh data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  // Update the columns definition to be more mobile-friendly
  // Find the columns definition in the LoanComponent and update it:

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
      header: ({ column }) => {
        return isMobile ? (
          <div>Loan</div>
        ) : (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="p-0 hover:bg-transparent"
          >
            Loan
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => <div className="font-medium">{row.getValue("loanName")}</div>,
    },
    {
      accessorKey: "dueDate",
      header: ({ column }) => {
        return isMobile ? (
          <div>Due</div>
        ) : (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="p-0 hover:bg-transparent"
          >
            Due Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => format(new Date(row.getValue("dueDate")), isMobile ? "MM/dd" : "MMM d, yyyy"),
    },
    {
      accessorKey: "amountDue",
      header: ({ column }) => {
        return isMobile ? (
          <div className="text-right">Amount</div>
        ) : (
          <div className="text-right">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="p-0 hover:bg-transparent"
            >
              Amount
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )
      },
      cell: ({ row }) => (
        <div className="text-right font-medium">
          {isMobile
            ? row.getValue<number>("amountDue").toFixed(0)
            : `ZMK ${row.getValue<number>("amountDue").toFixed(2)}`}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <Badge
            variant={status === "Paid" ? "success" : status === "Upcoming" ? "destructive" : "secondary"}
            className="font-medium text-xs whitespace-nowrap"
          >
            {status === "Upcoming" && !isMobile && <Clock className="mr-1 h-3 w-3" />}
            {status === "Paid" && !isMobile && <CheckCircle2 className="mr-1 h-3 w-3" />}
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
                <Wallet className="h-4 w-4 mr-2" />
                Make Payment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("View details", payment)}>
                <FileText className="h-4 w-4 mr-2" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSetReminder(payment)}>
                <Bell className="h-4 w-4 mr-2" />
                Set Reminder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: filteredPaymentSchedule,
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

  const totalDue = useMemo(
    () => paymentSchedule.reduce((sum, payment) => sum + (payment.status !== "Paid" ? payment.amountDue : 0), 0),
    [paymentSchedule],
  )

  const upcomingCount = useMemo(
    () => paymentSchedule.filter((payment) => payment.status === "Upcoming").length,
    [paymentSchedule],
  )

  const loanDistribution = useMemo(
    () =>
      loans
        ? loans.map((loan) => ({
            name: loan.name,
            value: loan.amount,
          }))
        : [],
    [loans],
  )

  const loanComparison = useMemo(
    () =>
      loans
        ? loans.map((loan) => ({
            name: loan.name,
            interestRate: loan.interestRate,
            amount: loan.amount,
          }))
        : [],
    [loans],
  )

  const paymentsByLoan = useMemo(() => {
    const grouped = paymentSchedule.reduce(
      (acc, payment) => {
        if (!acc[payment.loanName]) {
          acc[payment.loanName] = 0
        }
        acc[payment.loanName] += payment.amountDue
        return acc
      },
      {} as Record<string, number>,
    )
    return Object.entries(grouped).map(([name, total]) => ({ name, total }))
  }, [paymentSchedule])

  // New chart data for payment trends
  const paymentTrends = useMemo(() => {
    if (!loans) return []

    // Hard-code the number of months to ensure it's valid
    const monthsToShow = 6
    const result = []
    const now = new Date()

    // Manually build the array instead of using Array.from or Array constructor
    for (let i = 0; i < monthsToShow; i++) {
      const month = addMonths(now, i)
      const monthName = format(month, "MMM yyyy")

      const totalDue = paymentSchedule
        .filter((payment) => {
          const paymentDate = new Date(payment.dueDate)
          return paymentDate.getMonth() === month.getMonth() && paymentDate.getFullYear() === month.getFullYear()
        })
        .reduce((sum, payment) => sum + payment.amountDue, 0)

      result.push({
        month: monthName,
        amount: totalDue,
      })
    }

    return result
  }, [loans, paymentSchedule])

  const handleMakePayment = (loanId: number) => {
    const loan = loans?.find((loan) => loan.id === loanId)

    if (!loan) {
      toast({
        title: "Error",
        description: "Loan not found",
        variant: "destructive",
      })
      return
    }

    if (loan.remainingBalance <= 0) {
      toast({
        title: "Payment Not Needed",
        description: "This loan has already been fully paid",
        variant: "default",
      })
      return
    }

    setSelectedLoan(loan)
    setPaymentAmount(loan.remainingBalance > 0 ? Math.min(loan.remainingBalance, loan.amount / loan.duration) : 0)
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

    // Ensure loanId is a number
    const loanId = Number(selectedLoan.id)

    console.log("Submitting payment:", {
      loanId,
      amount: paymentAmount,
      paymentMethod,
    })

    submitPayment(
      {
        loanId,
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
          console.error("Payment error:", error)
          toast({
            title: "Payment Failed",
            description: error instanceof Error ? error.message : "Failed to process payment. Please try again.",
            variant: "destructive",
          })
        },
      },
    )
  }

  const toggleAutoPay = (loanId: number) => {
    setIsAutoPayEnabled(!isAutoPayEnabled)
    console.log(`Auto-pay ${isAutoPayEnabled ? "enabled" : "disabled"} for loan ${loanId}`)
    toast({
      title: `Auto-pay ${isAutoPayEnabled ? "Enabled" : "Disabled"}`,
      description: `Auto-pay has been ${isAutoPayEnabled ? "enabled" : "disabled"} for loan ${loanId}`,
    })
  }

  const resetFilters = () => {
    setStatusFilter(null)
    setDateRange([null, null])
    setColumnFilters([])
    table.resetColumnFilters()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg font-medium">Loading your loans...</p>
          <p className="text-sm text-muted-foreground mt-2">Please wait while we fetch your data</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center max-w-md mx-auto">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-xl font-bold mb-2">Error loading loans</p>
          <p className="text-muted-foreground mb-6">{error.message}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full px-1 sm:px-4 py-4 sm:py-6 max-w-[100vw] overflow-hidden">
      <div className="bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 -mx-4 px-4 sm:px-6 pt-8 sm:pt-10 pb-16 sm:pb-20 mb-8 sm:mb-10 relative overflow-hidden rounded-lg">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6 sm:mb-10">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1 sm:mb-3 text-white tracking-tight">
                Loan Management
              </h1>
              <p className="text-white/80 text-sm sm:text-base md:text-lg">
                Manage your loans and payment schedules in one place
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white"
                onClick={() => {
                  // Download functionality
                  const headers = ["Loan Name", "Due Date", "Total Payment", "Status"]
                  const csvData = paymentSchedule.map((payment) => [
                    payment.loanName,
                    format(new Date(payment.dueDate), "MMM d, yyyy"),
                    `ZMK ${payment.amountDue.toFixed(2)}`,
                    payment.status,
                  ])
                  const csvContent = [headers.join(","), ...csvData.map((row) => row.join(","))].join("\n")
                  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
                  const link = document.createElement("a")
                  const url = URL.createObjectURL(blob)
                  link.setAttribute("href", url)
                  link.setAttribute("download", `payment_schedule_${format(new Date(), "yyyy-MM-dd")}.csv`)
                  link.style.visibility = "hidden"
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                }}
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white"
                onClick={refreshData}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                <span className="sr-only">Refresh</span>
              </Button>
            </div>
          </div>

          {/* Redesigned cards in a more sophisticated layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            {/* Main card - Total Due */}
            <Card className="lg:col-span-5 bg-gradient-to-br from-violet-600/90 to-indigo-700/90 backdrop-blur-md border-0 text-white  overflow-hidden relative">
              <div className="absolute inset-0 bg-white/5 backdrop-blur-sm"></div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500"></div>

              <CardContent className="p-6 sm:p-8 relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center mr-4">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-semibold">Total Due</CardTitle>
                      <CardDescription className="text-white/70">All outstanding payments</CardDescription>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10">
                    <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </div>

                <div className="mt-2">
                  <div className="text-4xl font-bold tracking-tight mb-2">ZMK {totalDue.toFixed(2)}</div>
                  <div className="flex items-center">
                    <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-500/30 px-2.5 py-0.5">
                      <ChevronUp className="h-3.5 w-3.5 mr-1" />
                      2.1%
                    </Badge>
                    <span className="text-sm text-white/70 ml-2">from last month</span>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-xl p-4">
                    <div className="text-white/70 text-sm mb-1">Next Payment</div>
                    <div className="font-semibold">{loans?.[0]?.nextPayment || "Mar 15, 2025"}</div>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4">
                    <div className="text-white/70 text-sm mb-1">Payment Method</div>
                    <div className="font-semibold flex items-center">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Bank Transfer
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Secondary cards - Upcoming Payments and Payment Progress */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <Card className="bg-gradient-to-br from-pink-600/90 to-rose-700/90 backdrop-blur-md border-0 text-white  overflow-hidden relative">
                <div className="absolute inset-0 bg-white/5 backdrop-blur-sm"></div>
                <div className="absolute -top-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-400 to-pink-500"></div>

                <CardContent className="p-6 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-lg font-semibold">Upcoming Payments</CardTitle>
                    <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <Bell className="h-5 w-5 text-white" />
                    </div>
                  </div>

                  <div className="mt-2">
                    <div className="text-3xl font-bold tracking-tight mb-2">{upcomingCount}</div>
                    <div className="flex items-center">
                      <Badge className="bg-blue-500/20 text-blue-100 border-blue-400/30 px-2.5 py-0.5">
                        <Clock className="h-3.5 w-3.5 mr-1" />
                        {loans?.[0]
                          ? (() => {
                              const baseDate = loans[0].nextPayment ? new Date(loans[0].nextPayment) : new Date()
                              const nextPaymentDate = new Date(baseDate)
                              nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1)
                              return `Next Payment: ${format(nextPaymentDate, "MMM d, yyyy")}`
                            })()
                          : "No upcoming payments"}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-white/70">Recent Activity</span>
                      <span className="text-white/70">Last 30 days</span>
                    </div>
                    <div className="space-y-2">
                      {loans
                        ?.filter(
                          (loan) =>
                            (loan.status === "APPROVED" || loan.status === "PARTIALLY_PAID") &&
                            loan.remainingBalance > 0,
                        )
                        .sort((a, b) => {
                          const dateA = calculateNextPaymentDate(a).getTime()
                          const dateB = calculateNextPaymentDate(b).getTime()
                          return dateA - dateB
                        })
                        .slice(0, 3)
                        .map((loan) => {
                          const nextPaymentDate = calculateNextPaymentDate(loan)

                          return (
                            <div
                              key={loan.id}
                              className="flex items-center justify-between bg-white/10 rounded-lg p-2.5"
                            >
                              <div className="flex items-center">
                                <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center mr-3">
                                  <FileText className="h-4 w-4 text-white" />
                                </div>
                                <div>
                                  <div className="font-medium text-sm">{loan.name}</div>
                                  <div className="text-xs text-white/70">
                                    {loan.remainingBalance <= 0
                                      ? "Fully Paid"
                                      : `Next Payment: ${format(nextPaymentDate, "MMM d, yyyy")}`}
                                  </div>
                                </div>
                              </div>
                              <div>
                                <div className="font-medium text-right">ZMK {loan.amount.toFixed(2)}</div>
                                <div className="text-xs text-white/70 text-right">
                                  {loan.remainingBalance <= 0 ? (
                                    <span className="text-emerald-400">Completed</span>
                                  ) : (
                                    `Balance: ZMK ${loan.remainingBalance.toFixed(2)}`
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-600/90 to-cyan-700/90 backdrop-blur-md border-0 text-white  overflow-hidden relative">
                <div className="absolute inset-0 bg-white/5 backdrop-blur-sm"></div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-cyan-500"></div>

                <CardContent className="p-6 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-lg font-semibold">Payment Progress</CardTitle>
                    <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                  </div>

                  {loans &&
                    loans.length > 0 &&
                    (() => {
                      const totalAmount = loans.reduce((sum, loan) => sum + loan.amount, 0)
                      const totalPaid = loans.reduce((sum, loan) => sum + (loan.amount - loan.remainingBalance), 0)
                      const progressPercentage = (totalPaid / totalAmount) * 100
                      const remainingPercentage = 100 - progressPercentage

                      const activeLoans = loans.filter(
                        (loan) => loan.status === "APPROVED" || loan.status === "PARTIALLY_PAID",
                      )
                      const completedLoans = loans.filter((loan) => loan.remainingBalance <= 0)
                      const totalPayments = activeLoans.reduce(
                        (sum, loan) => sum + Math.ceil(loan.remainingBalance / (loan.amount / loan.duration)),
                        0,
                      )

                      return (
                        <>
                          <div className="mt-2">
                            <div className="text-3xl font-bold tracking-tight mb-2">
                              {progressPercentage.toFixed(0)}%
                            </div>
                            <div className="mt-2 relative">
                              <div className="h-3 w-full bg-white/20 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full"
                                  style={{ width: `${progressPercentage}%` }}
                                ></div>
                              </div>
                            </div>
                            <p className="text-sm text-white/70 mt-2">
                              {remainingPercentage.toFixed(0)}% remaining to complete all payments
                            </p>
                          </div>

                          <div className="mt-6 grid grid-cols-3 gap-2">
                            <div className="bg-white/10 rounded-lg p-2 text-center">
                              <div className="text-2xl font-bold">{activeLoans.length}</div>
                              <div className="text-xs text-white/70">Active Loans</div>
                            </div>
                            <div className="bg-white/10 rounded-lg p-2 text-center">
                              <div className="text-2xl font-bold">{totalPayments}</div>
                              <div className="text-xs text-white/70">Payments Left</div>
                            </div>
                            <div className="bg-white/10 rounded-lg p-2 text-center">
                              <div className="text-2xl font-bold">{completedLoans.length}</div>
                              <div className="text-xs text-white/70">Completed</div>
                            </div>
                          </div>
                        </>
                      )
                    })()}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Card className="w-full mb-6 sm:mb-8 border-0  overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="flex flex-col space-y-1.5 p-6 sm:p-8 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-b">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold">Payment Schedule</CardTitle>
              <CardDescription>Manage and track your upcoming loan payments</CardDescription>
            </div>
            {/* <div className="flex items-center gap-2">
              {!isMobile && (
                <Button variant="outline" size="sm" onClick={resetFilters} className="h-9">
                  <X className="h-4 w-4 mr-2" />
                  Reset Filters
                </Button>
              )}
              {isMobile ? (
                <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 w-full">
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="bottom" className="h-[80vh] px-4 py-6">
                    <SheetHeader className="mb-4">
                      <SheetTitle>Filter Payments</SheetTitle>
                    </SheetHeader>
                    <ScrollArea className="h-[calc(100%-4rem)]">
                      <div className="space-y-6 px-1">
                        <div className="space-y-2">
                          <Label>Status</Label>
                          <Select value={statusFilter || ""} onValueChange={(value) => setStatusFilter(value || null)}>
                            <SelectTrigger>
                              <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All statuses</SelectItem>
                              <SelectItem value="Upcoming">Upcoming</SelectItem>
                              <SelectItem value="Scheduled">Scheduled</SelectItem>
                              <SelectItem value="Paid">Paid</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Date Range</Label>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <Label className="text-xs">From</Label>
                              <Input
                                type="date"
                                value={dateRange[0] ? format(dateRange[0], "yyyy-MM-dd") : ""}
                                onChange={(e) => {
                                  const date = e.target.value ? new Date(e.target.value) : null
                                  setDateRange([date, dateRange[1]])
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">To</Label>
                              <Input
                                type="date"
                                value={dateRange[1] ? format(dateRange[1], "yyyy-MM-dd") : ""}
                                onChange={(e) => {
                                  const date = e.target.value ? new Date(e.target.value) : null
                                  setDateRange([dateRange[0], date])
                                }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between pt-4">
                          <Button variant="outline" onClick={resetFilters}>
                            Reset
                          </Button>
                          <Button onClick={() => setIsFilterSheetOpen(false)}>Apply Filters</Button>
                        </div>
                      </div>
                    </ScrollArea>
                  </SheetContent>
                </Sheet>
              ) : (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9">
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-4">
                      <h4 className="font-medium">Filter Payments</h4>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={statusFilter || "all"} onValueChange={(value) => setStatusFilter(value || null)}>
                          <SelectTrigger>
                            <SelectValue placeholder="All statuses" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            <SelectItem value="Upcoming">Upcoming</SelectItem>
                            <SelectItem value="Scheduled">Scheduled</SelectItem>
                            <SelectItem value="Paid">Paid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date Range</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">From</Label>
                            <Input
                              type="date"
                              value={dateRange[0] ? format(dateRange[0], "yyyy-MM-dd") : ""}
                              onChange={(e) => {
                                const date = e.target.value ? new Date(e.target.value) : null
                                setDateRange([date, dateRange[1]])
                              }}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">To</Label>
                            <Input
                              type="date"
                              value={dateRange[1] ? format(dateRange[1], "yyyy-MM-dd") : ""}
                              onChange={(e) => {
                                const date = e.target.value ? new Date(e.target.value) : null
                                setDateRange([dateRange[0], date])
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div> */}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="table" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b px-4 sm:px-6">
              <TabsList className="w-full h-10 sm:h-12 md:h-12 bg-transparent justify-start gap-0 sm:gap-2 md:gap-4 overflow-x-auto px-0 flex-wrap">
                <TabsTrigger
                  value="table"
                  className={`data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 data-[state=active]:shadow-none rounded-none px-1 h-10 sm:h-12 md:h-14 text-xs sm:text-sm ${activeTab === "table" ? "text-indigo-600 font-medium" : ""}`}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  <span className="whitespace-nowrap">Table View</span>
                </TabsTrigger>
                <TabsTrigger
                  value="summary"
                  className={`data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 data-[state=active]:shadow-none rounded-none px-1 h-10 sm:h-12 md:h-14 text-xs sm:text-sm ${activeTab === "summary" ? "text-indigo-600 font-medium" : ""}`}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  <span className="whitespace-nowrap">Summary</span>
                </TabsTrigger>
                <TabsTrigger
                  value="forecast"
                  className={`data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 data-[state=active]:shadow-none rounded-none px-1 h-10 sm:h-12 md:h-14 text-xs sm:text-sm ${activeTab === "forecast" ? "text-indigo-600 font-medium" : ""}`}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  <span className="whitespace-nowrap">Forecast</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-4 sm:p-6">
              <TabsContent value="table" className="space-y-4 mt-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full">
                    <div className="relative w-full sm:max-w-sm mb-2 sm:mb-0">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search loans..."
                        value={(table.getColumn("loanName")?.getFilterValue() as string) ?? ""}
                        onChange={(event) => table.getColumn("loanName")?.setFilterValue(event.target.value)}
                        className="w-full pl-9"
                      />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto">
                          Columns <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        {table
                          .getAllColumns()
                          .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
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
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <Button
                      variant="outline"
                      onClick={handleBulkPayment}
                      className="w-full sm:w-auto"
                      disabled={table.getFilteredSelectedRowModel().rows.length === 0}
                    >
                      <Wallet className="mr-2 h-4 w-4" />
                      Pay Selected
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsReminderDialogOpen(true)}
                      className="w-full sm:w-auto"
                    >
                      <Bell className="mr-2 h-4 w-4" />
                      Set Reminders
                    </Button>
                  </div>
                </div>
                <div className="w-full">
                  <DataTable columns={columns} data={filteredPaymentSchedule} />
                </div>
              </TabsContent>

              <TabsContent value="summary" className="space-y-6 mt-0">
                <Card className="border ">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center">
                        <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                        Payments by Loan
                      </CardTitle>
                      <Badge variant="outline" className="font-medium">
                        Last 30 days
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 sm:p-6">
                    <div className="h-[200px] sm:h-[300px] md:h-[350px] w-full px-0">
                      <ResponsiveContainer width="95%" height="100%">
                        <BarChart data={paymentsByLoan} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="name" angle={-45} textAnchor="end" height={70} tick={{ fontSize: 12 }} />
                          <YAxis />
                          <RechartsTooltip
                            formatter={(value) => [`ZMK ${value}`, "Total Amount"]}
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "8px",
                              // boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              border: "none",
                            }}
                          />
                          <Bar dataKey="total" fill="#6366f1" name="Total Amount" radius={[4, 4, 0, 0]} barSize={40} />
                          <Legend />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                  <Card className="border">
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center">
                          <TrendingUp className="h-5 w-5 mr-2 text-primary" />
                          Loan Comparison
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0 sm:p-6">
                      <div className="h-[200px] sm:h-[300px] md:h-[350px] w-full px-0">
                        <ResponsiveContainer width="95%" height="100%">
                          <BarChart data={loanComparison} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={70} tick={{ fontSize: 12 }} />
                            <YAxis yAxisId="left" orientation="left" stroke="#6366f1" />
                            <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                            <RechartsTooltip
                              contentStyle={{
                                backgroundColor: "rgba(255, 255, 255, 0.95)",
                                borderRadius: "8px",
                                // boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                                border: "none",
                              }}
                            />
                            <Legend />
                            <Bar
                              yAxisId="left"
                              dataKey="amount"
                              fill="#6366f1"
                              name="Loan Amount"
                              radius={[4, 4, 0, 0]}
                            />
                            <Bar
                              yAxisId="right"
                              dataKey="interestRate"
                              fill="#10b981"
                              name="Interest Rate (%)"
                              radius={[4, 4, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border ">
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center">
                          <PieChartIcon className="h-5 w-5 mr-2 text-primary" />
                          Loan Distribution
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6">
                      <div className="h-[200px] sm:h-[300px] md:h-[350px] w-full px-0">
                        <ResponsiveContainer width="95%" height="100%">
                          <PieChart>
                            <Pie
                              data={loanDistribution}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {loanDistribution.map((entry, index) => (
                                <Cell key={`loan-dist-${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip
                              formatter={(value) => [`ZMK ${value}`, "Amount"]}
                              contentStyle={{
                                backgroundColor: "rgba(255, 255, 255, 0.95)",
                                borderRadius: "8px",
                                // boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                                border: "none",
                              }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {loanDistribution.map((entry, index) => (
                          <div key={`loan-dist-${entry.name}-${index}`} className="flex items-center">
                            <div
                              className="w-3 h-3 mr-2 rounded-sm"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            ></div>
                            <span className="text-sm truncate">
                              {entry.name}: ZMK {entry.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="forecast" className="space-y-6 mt-0">
                <Card className="border">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2 text-primary" />
                        Payment Forecast (Next 6 Months)
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 sm:p-6">
                    <div className="h-[200px] sm:h-[300px] md:h-[350px] w-full px-0">
                      <ResponsiveContainer width="95%" height="100%">
                        <AreaChart data={paymentTrends} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <RechartsTooltip
                            formatter={(value) => [`ZMK ${value}`, "Amount Due"]}
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "8px",
                              // boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              border: "none",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#6366f1"
                            fill="url(#colorAmount)"
                            name="Amount Due"
                          />
                          <defs>
                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                            </linearGradient>
                          </defs>
                          <Legend />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-6 p-4 bg-muted/20 rounded-lg mx-4 sm:mx-0">
                      <h4 className="font-medium mb-2 flex items-center">
                        <Info className="h-4 w-4 mr-2 text-primary" />
                        Payment Insights
                      </h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start">
                          <CheckCircle2 className="h-4 w-4 mr-2 text-green-500 mt-0.5 shrink-0" />
                          <span>
                            Your highest payment month will be{" "}
                            {
                              paymentTrends.reduce(
                                (max, item) => (item.amount > max.amount ? item : max),
                                paymentTrends[0],
                              ).month
                            }
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle2 className="h-4 w-4 mr-2 text-green-500 mt-0.5 shrink-0" />
                          <span>
                            Total payments over the next 6 months: ZMK{" "}
                            {paymentTrends.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}
                          </span>
                        </li>
                        <li className="flex items-start">
                          <CheckCircle2 className="h-4 w-4 mr-2 text-green-500 mt-0.5 shrink-0" />
                          <span>
                            Average monthly payment: ZMK{" "}
                            {(paymentTrends.reduce((sum, item) => sum + item.amount, 0) / paymentTrends.length).toFixed(
                              2,
                            )}
                          </span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-between gap-3 p-4 sm:p-6 bg-muted/20">
          {/* <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => {
              const headers = ["Loan Name", "Due Date", "Total Payment", "Status"]

              const csvData = paymentSchedule.map((payment) => [
                payment.loanName,
                format(new Date(payment.dueDate), "MMM d, yyyy"),
                `ZMK ${payment.amountDue.toFixed(2)}`,
                payment.status,
              ])

              const csvContent = [headers.join(","), ...csvData.map((row) => row.join(","))].join("\n")

              const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
              const link = document.createElement("a")
              const url = URL.createObjectURL(blob)
              link.setAttribute("href", url)
              link.setAttribute("download", `payment_schedule_${format(new Date(), "yyyy-MM-dd")}.csv`)
              link.style.visibility = "hidden"
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Schedule
          </Button> */}
          {/* <Button variant="default" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700">
            <CreditCard className="mr-2 h-4 w-4" />
            Set Up Auto-Pay
          </Button> */}
        </CardFooter>
      </Card>

      <div className="flex items-center justify-between mb-6 mt-10">
        <h2 className="text-2xl font-bold">Your Active Loans</h2>
      </div>
      <div className="grid gap-3 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6 sm:mb-8">
        {loans
          ?.filter((loan) => loan.status === "APPROVED" || loan.status === "PARTIALLY_PAID")
          .sort((a, b) => {
            const dateA = calculateNextPaymentDate(a).getTime()
            const dateB = calculateNextPaymentDate(b).getTime()
            return dateA - dateB
          })
          .map((loan, index) => {
            const nextPaymentDate = calculateNextPaymentDate(loan)

            return (
              <Card
                key={`loan-${loan.id}-${index}`}
                className="relative overflow-hidden border-0 sm: mb-5 hover:shadow-2xl transition-all duration-300 bg-white dark:bg-slate-900"
              >
                {loan.remainingBalance <= 0 && (
                  <div className="absolute top-0 right-0 bg-green-500 text-white px-3 py-1 rounded-bl-lg font-medium text-xs z-10">
                    PAID
                  </div>
                )}
                <CardHeader className="pb-2 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-4 sm:p-6 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg line-clamp-1">{loan.name}</CardTitle>
                  </div>
                  {/* <CardDescription>Loan ID: {loan.id}</CardDescription> */}
                </CardHeader>
                <CardContent className="pt-4 px-4 sm:px-6">
                  <div className="mt-2 flex justify-between items-baseline flex-wrap gap-2">
                    <div className="text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      ZMK {loan.amount.toFixed(2)}
                    </div>
                    <Badge variant={loan.status === "PARTIALLY_PAID" ? "default" : "success"} className="font-medium">
                      {loan.status === "PARTIALLY_PAID" ? "Pending" : loan.status}
                    </Badge>
                  </div>
                  <div className="mt-4 relative">
                    <Progress
                      value={((loan.amount - loan.remainingBalance) / loan.amount) * 100}
                      className="h-2 [&>div]:bg-indigo-600 dark:[&>div]:bg-indigo-500"
                    />
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground flex justify-between">
                    <span>ZMK {loan.remainingBalance.toFixed(2)} remaining</span>
                    <span>{(((loan.amount - loan.remainingBalance) / loan.amount) * 100).toFixed(0)}% paid</span>
                  </div>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="bg-muted/30 p-3 rounded-md">
                      <Label className="font-medium flex items-center">
                        <Calendar className="mr-1 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        Next Payment
                      </Label>
                      <div className="mt-1 font-medium">
                        {loan.remainingBalance <= 0 ? "Fully Paid" : format(nextPaymentDate, "MMM d, yyyy")}
                      </div>
                    </div>
                    <div className="bg-muted/30 p-3 rounded-md">
                      <Label className="font-medium flex items-center">
                        <Percent className="mr-1 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        Interest Rate
                      </Label>
                      <div className="mt-1 font-medium">{loan.interestRate || 0}%</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between pt-4 border-t bg-muted/10 px-4 sm:px-6 py-4 gap-4">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => console.log(`View details for loan ${loan.id}`)}
                          className="flex-1 sm:flex-none"
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          <span className="hidden sm:inline">Details</span>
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
                        <Button
                          variant={loan.remainingBalance <= 0 ? "outline" : "default"}
                          size="sm"
                          onClick={() => handleMakePayment(loan.id)}
                          disabled={loan.remainingBalance <= 0}
                          className={`flex-1 sm:flex-none ${loan.remainingBalance > 0 ? "bg-indigo-600 hover:bg-indigo-700" : ""}`}
                        >
                          <Wallet className="mr-2 h-4 w-4" />
                          <span className="hidden sm:inline">{loan.remainingBalance <= 0 ? "Paid" : "Pay Now"}</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{loan.remainingBalance <= 0 ? "This loan is fully paid" : "Make a payment on this loan"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardFooter>
                {/* <div className="absolute top-2 right-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Switch
                          id={`autopay-${loan.id}`}
                          checked={isAutoPayEnabled}
                          onCheckedChange={() => toggleAutoPay(loan.id)}
                          disabled={loan.isPaid}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          {loan.isPaid
                            ? "Auto-pay not available for paid loans"
                            : isAutoPayEnabled
                              ? "Disable"
                              : "Enable"}{" "}
                          auto-pay for this loan
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div> */}
              </Card>
            )
          })}
      </div>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[425px] max-w-[90vw] p-0 overflow-hidden border-0  max-h-[80vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 px-6 py-4 border-b">
            <DialogHeader>
              <DialogTitle className="text-xl">Make a Payment</DialogTitle>
              <DialogDescription>Enter the amount you want to pay for {selectedLoan?.name}</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6">
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-3 sm:gap-4">
                <Label htmlFor="payment-amount" className="sm:text-right font-medium">
                  Amount
                </Label>
                <Input
                  id="payment-amount"
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => {
                    const value = Number.parseFloat(e.target.value)
                    if (!isNaN(value) && value >= 0) {
                      setPaymentAmount(value)
                    }
                  }}
                  className="col-span-1 sm:col-span-3"
                  placeholder="Enter amount"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-start sm:items-center gap-3 sm:gap-4">
                <Label htmlFor="payment-method" className="sm:text-right font-medium">
                  Payment Method
                </Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="col-span-1 sm:col-span-3">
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
                <div className="col-span-1 sm:col-span-4 space-y-2 bg-muted/20 p-3 sm:p-4 rounded-md mt-2 text-xs sm:text-sm">
                  <div className="flex justify-between text-sm">
                    <span>Loan Amount:</span>
                    <span className="font-medium">ZMK {selectedLoan.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Current Remaining Balance:</span>
                    <span className="font-medium">ZMK {selectedLoan.remainingBalance.toFixed(2)}</span>
                  </div>
                  {paymentAmount > 0 && (
                    <div className="flex justify-between text-sm font-medium pt-2 border-t">
                      <span>New Balance After Payment:</span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        ZMK {Math.max(0, selectedLoan.remainingBalance - paymentAmount).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50 dark:bg-slate-900 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setIsPaymentDialogOpen(false)
                setPaymentAmount(0)
                setSelectedLoan(null)
              }}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmPayment}
              disabled={
                Boolean(submittingPayment) ||
                !paymentAmount ||
                Boolean(selectedLoan && paymentAmount > selectedLoan.remainingBalance)
              }
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700"
            >
              {submittingPayment ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm Payment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
        <DialogContent className="sm:max-w-[425px] max-w-[90vw] p-0 overflow-hidden border-0  max-h-[80vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 px-6 py-4 border-b">
            <DialogHeader>
              <DialogTitle className="text-xl">Set Payment Reminders</DialogTitle>
              <DialogDescription>Configure when you want to be reminded about upcoming payments</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6">
            <div className="grid gap-4 py-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email-reminders" className="font-medium">
                    Email Reminders
                  </Label>
                  <Switch id="email-reminders" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="sms-reminders" className="font-medium">
                    SMS Reminders
                  </Label>
                  <Switch id="sms-reminders" />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="push-reminders" className="font-medium">
                    Push Notifications
                  </Label>
                  <Switch id="push-reminders" defaultChecked />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-medium">Reminder Schedule</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox id="r-1-day" defaultChecked />
                    <Label htmlFor="r-1-day">1 day before</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="r-3-days" />
                    <Label htmlFor="r-3-days">3 days before</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="r-1-week" defaultChecked />
                    <Label htmlFor="r-1-week">1 week before</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="r-2-weeks" />
                    <Label htmlFor="r-2-weeks">2 weeks before</Label>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50 dark:bg-slate-900 border-t">
            <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: "Reminders Set",
                  description: "Your payment reminders have been configured successfully.",
                })
                setIsReminderDialogOpen(false)
              }}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700"
            >
              Save Preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isBulkPaymentDialogOpen} onOpenChange={setIsBulkPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-w-[90vw] p-0 overflow-hidden border-0  max-h-[80vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 px-6 py-4 border-b">
            <DialogHeader>
              <DialogTitle className="text-xl">Bulk Payment</DialogTitle>
              <DialogDescription>Process payments for multiple loans at once</DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6">
            <div className="grid gap-4 py-4">
              <div className="bg-muted/20 p-4 rounded-md">
                <h4 className="font-medium mb-2">Selected Payments</h4>
                <div className="max-h-[200px] overflow-y-auto space-y-2">
                  {table.getFilteredSelectedRowModel().rows.map((row) => (
                    <div key={row.id} className="flex justify-between items-center text-sm p-2 border-b">
                      <div>
                        <div className="font-medium">{row.getValue("loanName")}</div>
                        <div className="text-muted-foreground">
                          {format(new Date(row.getValue("dueDate")), "MMM d, yyyy")}
                        </div>
                      </div>
                      <div className="font-medium">ZMK {row.getValue<number>("amountDue").toFixed(2)}</div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center font-medium mt-4 pt-2 border-t">
                  <span>Total Amount:</span>
                  <span>
                    ZMK{" "}
                    {table
                      .getFilteredSelectedRowModel()
                      .rows.reduce((sum, row) => sum + row.getValue<number>("amountDue"), 0)
                      .toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 items-center gap-4">
                <Label htmlFor="bulk-payment-method" className="font-medium">
                  Payment Method
                </Label>
                <Select defaultValue="BANK_TRANSFER" onValueChange={() => {}}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                    <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                    <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50 dark:bg-slate-900 border-t">
            <Button variant="outline" onClick={() => setIsBulkPaymentDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: "Bulk Payment Processed",
                  description: `Successfully processed payments for ${table.getFilteredSelectedRowModel().rows.length} loans.`,
                  className: "bg-green-500 text-white",
                })
                setIsBulkPaymentDialogOpen(false)
              }}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700"
            >
              Process Payments
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function Page() {
  useEffect(() => {
    // Fix for mobile overflow issues
    document.documentElement.style.overflowX = "hidden"
    document.body.style.overflowX = "hidden"

    return () => {
      document.documentElement.style.overflowX = ""
      document.body.style.overflowX = "hidden"
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex flex-col min-h-screen bg-background max-w-[100vw] overflow-x-hidden">
        <div className="w-full mx-auto space-y-6">
          <LoanComponent />
        </div>
      </div>
    </QueryClientProvider>
  )
}

