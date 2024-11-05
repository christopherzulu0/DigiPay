'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, CreditCard, DollarSign, HelpCircle, Home, Plus, Settings, User, Moon, Sun, Send, Paperclip, ChevronDown, Users, Briefcase,  Bell, Download, FileText, TrendingUp, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, MoreHorizontal, BadgeCheck } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Sector } from 'recharts'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Checkbox } from '@/components/ui/checkbox'
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Calendar } from '@/components/ui/calendar'


// Mock data (same as before)
const mockUserData = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  nrcPassportNumber: "123456789",
  residentialAddress: "123 Main St, Anytown, USA",
  gender: "Male",
  dob: "1990-01-01",
  primaryContact: "+1 (555) 123-4567",
  email: "john.doe@example.com",
  joinedDate: "2023-01-01",
  status: "Active",
  role: "Member",
  avatar: "/placeholder.svg?height=40&width=40",
}

const mockLoans = [
  { id: 1, categoryId: 1, name: "Personal Loan", amount: 5000, remainingBalance: 3500, nextPayment: "2024-03-15", status: "Active", interestRate: 5.5, duration: 24 },
  { id: 2, categoryId: 2, name: "Business Loan", amount: 10000, remainingBalance: 8000, nextPayment: "2024-03-20", status: "Active", interestRate: 6.0, duration: 36 },
  { id: 3, categoryId: 3, name: "Home Improvement Loan", amount: 15000, remainingBalance: 12000, nextPayment: "2024-04-01", status: "Pending Approval", interestRate: 4.5, duration: 48 },
]

const mockPaymentHistory = [
  { id: 1, date: "2024-02-15", amount: 500, status: "Paid", loanId: 1 },
  { id: 2, date: "2024-01-15", amount: 500, status: "Paid", loanId: 1 },
  { id: 3, date: "2023-12-15", amount: 500, status: "Paid", loanId: 1 },
  { id: 4, date: "2024-02-20", amount: 750, status: "Paid", loanId: 2 },
  { id: 5, date: "2024-01-20", amount: 750, status: "Paid", loanId: 2 },
  { id: 6, date: "2023-12-20", amount: 750, status: "Paid", loanId: 2 },
]

const mockNotifications = [
  { id: 1, message: "Your next payment for Personal Loan is due in 3 days", type: "warning" },
  { id: 2, message: "New loan offer: Up to $20,000 at 4.5% APR", type: "info" },
  { id: 3, message: "Your Home Improvement Loan application is under review", type: "info" },
]

const mockAchievements = [
  { id: 1, title: "First Loan", description: "Successfully took out your first loan", completed: true },
  { id: 2, title: "Perfect Payer", description: "Made 12 consecutive on-time payments", completed: false },
  { id: 3, title: "Diverse Portfolio", description: "Have active loans in 3 different categories", completed: false },
]

const mockDependents = [
  { id: 1, firstName: "Jane", lastName: "Doe", relationship: "Spouse", gender: "Female", dob: "1992-05-15" },
  { id: 2, firstName: "Jimmy", lastName: "Doe", relationship: "Child", gender: "Male", dob: "2015-10-20" },
]

const mockBankAccounts = [
  { id: 1, accountName: "John Doe Checking", accountNumber: "1234567890", bankName: "Big Bank", sortCode: "010203" },
  { id: 2, accountName: "John Doe Savings", accountNumber: "0987654321", bankName: "Safe Bank", sortCode: "040506" },
]

const mockMobileMoneyAccounts = [
  { id: 1, network: "MobilePay", accountNumber: "0123456789" },
  { id: 2, network: "QuickCash", accountNumber: "9876543210" },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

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

const paymentTrend = [
  { month: "Jan", amount: 1500 },
  { month: "Feb", amount: 1500 },
  { month: "Mar", amount: 1500 },
  { month: "Apr", amount: 1500 },
  { month: "May", amount: 1500 },
]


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


export default function ImprovedLoanDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [darkMode, setDarkMode] = useState(false)
  const [loanAmount, setLoanAmount] = useState(5000)
  const [loanTerm, setLoanTerm] = useState(12)
  const [interestRate, setInterestRate] = useState(5)
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [isAutoPayEnabled, setIsAutoPayEnabled] = useState(false)
  const [paymentSchedule, setPaymentSchedule] = useState(mockPaymentSchedule)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [isBulkPaymentDialogOpen, setIsBulkPaymentDialogOpen] = useState(false)
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [paymentHistoryExpanded, setPaymentHistoryExpanded] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { role: 'system', content: 'Hello! How can I assist you with your loans today?' }
  ])
  const [newMessage, setNewMessage] = useState('')

  const [activeIndex, setActiveIndex] = useState(0)

  const onPieEnter = (_, index) => {
    setActiveIndex(index)
  }

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const calculateMonthlyPayment = () => {
    const monthlyRate = interestRate / 100 / 12
    const payment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / (Math.pow(1 + monthlyRate, loanTerm) - 1)
    return payment.toFixed(2)
  }

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      setChatMessages([...chatMessages, { role: 'user', content: newMessage }])
      // Simulate bot response (in a real app, this would call an API)
      setTimeout(() => {
        setChatMessages(prev => [...prev, { role: 'system', content: "I'm here to help with your loan inquiries. How can I assist you further?" }])
      }, 1000)
      setNewMessage('')
    }
  }

  const totalLoanAmount = mockLoans.reduce((sum, loan) => sum + loan.amount, 0)
  const loanDistribution = mockLoans.map(loan => ({
    name: loan.name,
    value: loan.amount
  }))


  const handleMakePayment = (loanId) => {
    setSelectedLoan(mockLoans.find(loan => loan.id === loanId))
    setIsPaymentDialogOpen(true)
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


  const loanComparison = [
    { name: 'Personal Loan', interestRate: 5.5, amount: 5000 },
    { name: 'Business Loan', interestRate: 6.0, amount: 10000 },
    { name: 'Home Improvement', interestRate: 4.5, amount: 15000 },
  ]




  const columns: ColumnDef<typeof mockPaymentSchedule[0]>[] = [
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
      cell: ({ row }) => <div className="text-right">${row.getValue<number>("amountDue").toFixed(2)}</div>,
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


  const handlePayment = (payment) => {
    setSelectedPayment(payment)
    setIsPaymentDialogOpen(true)
  }

  const confirmPayment = () => {
    console.log(`Processing payment of ${selectedPayment.amountDue} for ${selectedPayment.loanName}`)
    setIsPaymentDialogOpen(false)
    const updatedSchedule = paymentSchedule.map(payment => 
      payment.id === selectedPayment.id ? {...payment, status: "Paid"} : payment
    )
    setPaymentSchedule(updatedSchedule)
  }

  const handleBulkPayment = () => {
    const selectedPayments = table.getFilteredSelectedRowModel().rows
    if (selectedPayments.length > 0) {
      setIsBulkPaymentDialogOpen(true)
    } else {
      alert("Please select at least one payment to process.")
    }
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

  const handleSetReminder = (payment) => {
    setSelectedPayment(payment)
    setIsReminderDialogOpen(true)
  }

  const confirmSetReminder = () => {
    console.log(`Setting reminder for payment of ${selectedPayment.amountDue} for ${selectedPayment.loanName}`)
    setIsReminderDialogOpen(false)
  }

  const table = useReactTable({
    data: paymentSchedule,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      columnVisibility,
    },
  })



  const totalDue = useMemo(() => paymentSchedule.reduce((sum, payment) => sum + payment.amountDue, 0), [paymentSchedule])
  const upcomingCount = useMemo(() => paymentSchedule.filter(payment => payment.status === "Upcoming").length, [paymentSchedule])

  const paymentsByLoan = useMemo(() => {
    const grouped = paymentSchedule.reduce((acc, payment) => {
      if (!acc[payment.loanName]) {
        acc[payment.loanName] = 0;
      }
      acc[payment.loanName] += payment.amountDue;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(grouped).map(([name, total]) => ({ name, total }));
  }, [paymentSchedule]);


  return (
    <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-gray-800 p-4 shadow-md flex flex-col">
        <div className="flex items-center space-x-4 mb-6">
          <Avatar>
            <AvatarImage src={mockUserData.avatar} alt={`${mockUserData.firstName} ${mockUserData.lastName}`} />
            <AvatarFallback>{mockUserData.firstName[0]}{mockUserData.lastName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold dark:text-white">{mockUserData.firstName} {mockUserData.lastName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{mockUserData.email}</p>
          </div>
        </div>
        <nav className="space-y-1 flex-grow">
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("overview")}>
            <Home className="mr-2 h-4 w-4" />
            Overview
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("loans")}>
            <CreditCard className="mr-2 h-4 w-4" />
            My Loans
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("payments")}>
            <DollarSign className="mr-2 h-4 w-4" />
            Payments
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("apply")}>
            <Plus className="mr-2 h-4 w-4" />
            Apply for Loan
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("profile")}>
            <User className="mr-2 h-4 w-4" />
            Profile
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("dependents")}>
            <Users className="mr-2 h-4 w-4" />
            Dependents
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("accounts")}>
            <Briefcase className="mr-2 h-4 w-4" />
            Linked Accounts
          </Button>
          <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab("credit")}>
            {/* <CreditScore className="mr-2 h-4 w-4" /> */}
            Credit Rating
          </Button>
        </nav>
        <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm">
              <HelpCircle className="h-4 w-4 mr-2" />
              Help
            </Button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <Label htmlFor="dark-mode" className="flex items-center cursor-pointer">
              <Sun className="h-4 w-4 mr-2" />
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
              <Moon className="h-4 w-4 ml-2" />
            </Label>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto bg-gray-100 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold dark:text-white">Welcome back, {mockUserData.firstName}!</h1>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <Bell className="h-4 w-4" />
                  <span className="sr-only">Notifications</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[300px]">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {mockNotifications.map((notification) => (
                  <DropdownMenuItem key={notification.id}>
                    <span className={`mr-2 h-2 w-2 rounded-full ${notification.type === 'warning' ? 'bg-yellow-400' : 'bg-blue-400'}`} />
                    {notification.message}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Loan Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${totalLoanAmount.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  Across {mockLoans.length} active loans
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$500.00</div>
                <p className="text-xs text-muted-foreground">
                  Due on March 15, 2024
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
                {/* <CreditScore className="h-4 w-4 text-muted-foreground" /> */}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">720</div>
                <p className="text-xs text-muted-foreground">
                  Good - Last updated 7 days ago
                
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="loans">My Loans</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="apply">Apply</TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="dependents">Dependents</TabsTrigger>
              <TabsTrigger value="accounts">Accounts</TabsTrigger>
              <TabsTrigger value="credit">Credit</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Loan Distribution</CardTitle>
            <CardDescription>Interactive breakdown of your current loans</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                value: {
                  label: "Amount",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    activeIndex={activeIndex}
                    activeShape={renderActiveShape}
                    data={loanDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    onMouseEnter={onPieEnter}
                  >
                    {loanDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {loanDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center">
                  <div className="w-3 h-3 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm">{entry.name}: ${entry.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Financial Summary</CardTitle>
            <CardDescription>Key metrics at a glance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Debt</span>
                <span className="text-2xl font-bold">${loanDistribution.reduce((acc, curr) => acc + curr.value, 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Monthly Payment</span>
                <span className="text-2xl font-bold">$1,500</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Interest Rate (Avg)</span>
                <span className="text-2xl font-bold">4.5%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Debt-to-Income Ratio</span>
                <span className="text-2xl font-bold">32%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest loan-related actions</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              {mockPaymentHistory.slice(0, paymentHistoryExpanded ? undefined : 5).map((payment) => (
                <div key={payment.id} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <DollarSign className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">Payment for Loan #{payment.loanId}</p>
                        <p className="text-sm text-muted-foreground">{payment.date}</p>
                      </div>
                    </div>
                    <p className="text-sm font-medium">${payment.amount}</p>
                  </div>
                </div>
              ))}
            </ScrollArea>
            {mockPaymentHistory.length > 5 && (
              <button
                className="mt-4 text-sm text-primary hover:underline w-full text-center"
                onClick={() => setPaymentHistoryExpanded(!paymentHistoryExpanded)}
              >
                {paymentHistoryExpanded ? "Show Less" : "Show More"}
              </button>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Payment Trend</CardTitle>
            <CardDescription>Your payment history over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                amount: {
                  label: "Payment Amount",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[250px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={paymentTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="amount" stroke="var(--color-amount)" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
          <CardDescription>Track your financial milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockAchievements.map((achievement) => (
              <div key={achievement.id} className="flex flex-col p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={achievement.completed ? "default" : "secondary"}>
                    {achievement.completed ? "Completed" : "In Progress"}
                  </Badge>
                  {achievement.completed && <BadgeCheck className="w-5 h-5 text-green-500" />}
                </div>
                <span className="font-medium mb-1">{achievement.title}</span>
                <span className="text-sm text-gray-500 mb-2">{achievement.description}</span>
                <Progress value={achievement.progress} className="h-2" />
                <span className="text-xs text-right mt-1">{achievement.progress}%</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  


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
                  <div className="text-2xl font-bold">${totalDue.toFixed(2)}</div>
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
                value={selectedPayment ? `$${selectedPayment.amountDue.toFixed(2)}` : ""}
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
                value={`$${table.getFilteredSelectedRowModel().rows.reduce((sum, row) => sum + row.original.amountDue, 0).toFixed(2)}`}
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
        {mockLoans.map((loan) => (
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
                <div className="text-2xl font-bold">${loan.amount.toFixed(2)}</div>
                <Badge variant={loan.status === 'Active' ? 'default' : 'secondary'}>
                  {loan.status}
                </Badge>
              </div>
              <Progress 
                value={(loan.amount - loan.remainingBalance) / loan.amount * 100} 
                className="mt-4"
              />
              <div className="mt-2 text-sm text-muted-foreground">
                ${loan.remainingBalance.toFixed(2)} remaining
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
                      .filter((column) => column.getCanHide())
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
                <Button variant="outline" onClick={() => console.log("Bulk pay selected")}>
                  Pay Selected
                </Button>
                <Button variant="outline" onClick={() => console.log("Set reminders for selected")}>
                  Set Reminders
                </Button>
              </div>
            </div>
            <DataTable columns={columns} data={paymentSchedule} table={table} />
          </TabsContent>
          <TabsContent value="summary" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm  font-medium">
                    Total Due
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totalDue.toFixed(2)}</div>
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
              <CardContent className="pl-2">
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
                value={selectedPayment ? `$${selectedPayment.amountDue.toFixed(2)}` : ""}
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
    </Card>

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
            <TabsContent value="payments" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Payment History</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Payment Trend</CardTitle>
                  <CardDescription>Your payment history over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                  <TooltipProvider>
                   
                   <LineChart data={mockPaymentHistory}>
                     
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="amount" stroke="#8884d8" activeDot={{ r: 8 }} />
                    </LineChart>
                  
                    </TooltipProvider>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Detailed Payment History</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Loan</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockPaymentHistory.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{payment.date}</TableCell>
                          <TableCell>${payment.amount.toFixed(2)}</TableCell>
                          <TableCell>Loan #{payment.loanId}</TableCell>
                          <TableCell>
                            <Badge variant={payment.status === 'Paid' ? 'success' : 'destructive'}>
                              {payment.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="apply" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Apply for a New Loan</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Loan Application</CardTitle>
                  <CardDescription>Fill out the form below to apply for a new loan</CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="loan-type">Loan Type</Label>
                        <Select>
                          <SelectTrigger id="loan-type">
                            <SelectValue placeholder="Select loan type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="personal">Personal Loan</SelectItem>
                            <SelectItem value="business">Business Loan</SelectItem>
                            <SelectItem value="home">Home Improvement Loan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="loan-amount">Loan Amount</Label>
                        <Input id="loan-amount" type="number" placeholder="Enter amount" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="loan-purpose">Loan Purpose</Label>
                        <Input id="loan-purpose" placeholder="Briefly describe the purpose" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="loan-term">Loan Term (months)</Label>
                        <Input id="loan-term" type="number" placeholder="Enter term" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="additional-info">Additional Information</Label>
                      <Textarea id="additional-info" placeholder="Any other relevant details" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="document-upload">Upload Documents</Label>
                      <Input id="document-upload" type="file" multiple />
                    </div>
                  </form>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">Submit Application</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            <TabsContent value="profile" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Profile Information</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Personal Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input id="firstName" value={mockUserData.firstName} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input id="lastName" value={mockUserData.lastName} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" value={mockUserData.email} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="primaryContact">Phone</Label>
                        <Input id="primaryContact" value={mockUserData.primaryContact} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input id="address" value={mockUserData.residentialAddress} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nrcPassportNumber">NRC/Passport Number</Label>
                        <Input id="nrcPassportNumber" value={mockUserData.nrcPassportNumber} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender</Label>
                        <Select defaultValue={mockUserData.gender}>
                          <SelectTrigger id="gender">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input id="dob" type="date" value={mockUserData.dob} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Update Profile</Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="two-factor">Two-Factor Authentication</Label>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                      </div>
                      <Switch id="two-factor" />
                    </div>
                    <Button variant="outline">Change Password</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="dependents" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Dependents</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Your Dependents</CardTitle>
                  <CardDescription>Manage your registered dependents</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Relationship</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Date of Birth</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockDependents.map((dependent) => (
                        <TableRow key={dependent.id}>
                          <TableCell>{`${dependent.firstName} ${dependent.lastName}`}</TableCell>
                          <TableCell>{dependent.relationship}</TableCell>
                          <TableCell>{dependent.gender}</TableCell>
                          <TableCell>{dependent.dob}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Dependent
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            <TabsContent value="accounts" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Linked Accounts</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Bank Accounts</CardTitle>
                  <CardDescription>Manage your linked bank accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Account Name</TableHead>
                        <TableHead>Account Number</TableHead>
                        <TableHead>Bank Name</TableHead>
                        <TableHead>Sort Code</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockBankAccounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell>{account.accountName}</TableCell>
                          <TableCell>{account.accountNumber}</TableCell>
                          <TableCell>{account.bankName}</TableCell>
                          <TableCell>{account.sortCode}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Bank Account
                  </Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Mobile Money Accounts</CardTitle>
                  <CardDescription>Manage your linked mobile money accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Network</TableHead>
                        <TableHead>Account Number</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockMobileMoneyAccounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell>{account.network}</TableCell>
                          <TableCell>{account.accountNumber}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Mobile Money Account
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
            <TabsContent value="credit" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Credit Rating</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Your Credit Score</CardTitle>
                  <CardDescription>View and understand your credit rating</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-6xl font-bold mb-4">720</div>
                    <Badge>Good</Badge>
                    <p className="mt-4 text-sm text-muted-foreground">Last updated: 7 days ago</p>
                  </div>
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-2">Factors Affecting Your Score</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Payment History: Excellent</li>
                      <li>Credit Utilization: Good</li>
                      <li>Length of Credit History: Fair</li>
                      <li>Types of Credit: Good</li>
                    </ul>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>View Detailed Report</Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Income Verification</CardTitle>
                  <CardDescription>Upload documents to verify your income</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="income-proof">Income Proof Document</Label>
                      <Input id="income-proof" type="file" />
                    </div>
                    <div>
                      <Label htmlFor="rental-income">Rental Income (if applicable)</Label>
                      <Input id="rental-income" type="number" placeholder="Enter monthly rental income" />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Submit for Verification</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Chatbot */}
      {/* <div className="fixed bottom-4 right-4 w-80">
        <Card>
          <CardHeader>
            <CardTitle>Loan Assistant</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px] w-full pr-4">
              {chatMessages.map((message, index) => (
                <div key={index} className={`mb-2 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <span className={`inline-block p-2 rounded-lg ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {message.content}
                  </span>
                </div>
              ))}
            </ScrollArea>
          </CardContent>
          <CardFooter>
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex w-full items-center space-x-2">
              <Input
                type="text"
                placeholder="Ask about your loans..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
          </CardFooter>
        </Card>
      </div> */}
    </div>
  )
}


const renderActiveShape = (props) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
  const RADIAN = Math.PI / 180
  const sin = Math.sin(-RADIAN * midAngle)
  const cos = Math.cos(-RADIAN * midAngle)
  const sx = cx + (outerRadius + 10) * cos
  const sy = cy + (outerRadius + 10) * sin
  const mx = cx + (outerRadius + 30) * cos
  const my = cy + (outerRadius + 30) * sin
  const ex = mx + (cos >= 0 ? 1 : -1) * 22
  const ey = my
  const textAnchor = cos >= 0 ? "start" : "end"

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333">{`$${value.toLocaleString()}`}</text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#999">
        {`(${(percent * 100).toFixed(2)}%)`}
      </text>
    </g>
  )
}
   