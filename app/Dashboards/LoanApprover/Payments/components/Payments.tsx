"use client"

import { useState, useEffect, useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { CartesianGrid, ResponsiveContainer, XAxis, YAxis, PieChart, Pie, Cell, BarChart, Bar, Legend } from "recharts"
import {
  CalendarIcon,
  DollarSignIcon,
  ArrowUpDown,
  Download,
  RefreshCw,
  PlusCircle,
  TrendingUp,
  Wallet,
  CalendarIcon as CalendarIconSolid,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  BarChart2,
  PieChartIcon,
} from "lucide-react"
import { format, isWithinInterval, parseISO, addMonths } from "date-fns"
import dynamic from "next/dynamic"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const ClientOnly = dynamic(() => Promise.resolve(({ children }) => <>{children}</>), { ssr: false })

const currentDate = new Date()
const currentYear = currentDate.getFullYear()
const previousYear = currentYear - 1

const initialStartDate = new Date(previousYear, 0, 1) // January 1st of previous year
const stableDate = new Date(currentYear, 11, 31) // December 31st of current year

export default function Payments() {
  const [paymentHistory, setPaymentHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "ascending" })
  const [filterLoan, setFilterLoan] = useState("all")
  const [dateRange, setDateRange] = useState({ from: initialStartDate, to: stableDate })
  const [searchTerm, setSearchTerm] = useState("")
  const [amountRange, setAmountRange] = useState([0, 10000000])
  const [showPaidOnly, setShowPaidOnly] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(null)
  const [scheduledPayments, setScheduledPayments] = useState([])
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const [newScheduledPayment, setNewScheduledPayment] = useState({
    amount: "",
    loanId: "",
    frequency: "monthly",
    startDate: stableDate,
    endDate: addMonths(stableDate, 12),
  })

  const fetchPaymentData = async () => {
    const response = await fetch("/api/payments")
    if (!response.ok) {
      throw new Error("Failed to fetch payment data")
    }
    return response.json()
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval)
      }
    }
  }, [refreshInterval])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchPaymentData()
      setPaymentHistory(data)
    } catch (err) {
      setError("Failed to fetch payment data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const toggleAutoRefresh = () => {
    if (refreshInterval) {
      clearInterval(refreshInterval)
      setRefreshInterval(null)
    } else {
      const interval = setInterval(() => {
        fetchData()
      }, 5000) // Refresh every 5 seconds
      setRefreshInterval(interval)
    }
  }

  const handleSchedulePayment = () => {
    const newPayment = {
      id: Date.now(),
      ...newScheduledPayment,
      amount: Number.parseFloat(newScheduledPayment.amount),
    }
    setScheduledPayments([...scheduledPayments, newPayment])
    setShowScheduleDialog(false)
    setNewScheduledPayment({
      amount: "",
      loanId: "",
      frequency: "monthly",
      startDate: stableDate,
      endDate: addMonths(stableDate, 12),
    })
  }

  const totalPaid = useMemo(() => paymentHistory.reduce((sum, payment) => sum + payment.amount, 0), [paymentHistory])
  const averagePayment = useMemo(
    () => (paymentHistory.length ? totalPaid / paymentHistory.length : 0),
    [totalPaid, paymentHistory],
  )

  const pieChartData = useMemo(() => {
    return paymentHistory.reduce((acc, payment) => {
      const existingLoan = acc.find((item) => item.name === payment.loanName)
      if (existingLoan) {
        existingLoan.value += payment.amount
      } else {
        acc.push({ name: payment.loanName, value: payment.amount })
      }
      return acc
    }, [])
  }, [paymentHistory])

  const barChartData = useMemo(() => {
    return paymentHistory.reduce((acc, payment) => {
      const existingDate = acc.find((item) => item.date === payment.date)
      if (existingDate) {
        existingDate[payment.loanName] = (existingDate[payment.loanName] || 0) + payment.amount
      } else {
        acc.push({ date: payment.date, [payment.loanName]: payment.amount })
      }
      return acc
    }, [])
  }, [paymentHistory])

  const sortedPayments = useMemo(() => {
    const sortableItems = [...paymentHistory]
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1
        }
        return 0
      })
    }
    return sortableItems
  }, [paymentHistory, sortConfig])

  const filteredPayments = useMemo(() => {
    return sortedPayments.filter((payment) => {
      const paymentDate = parseISO(payment.date)
      const matchesLoan = filterLoan === "all" || payment.loanId.toString() === filterLoan
      const matchesDateRange = isWithinInterval(paymentDate, { start: dateRange.from, end: dateRange.to })
      const matchesSearch =
        payment.loanName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.status.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesAmountRange = payment.amount >= amountRange[0] && payment.amount <= amountRange[1]
      const matchesPaidStatus = !showPaidOnly || payment.status === "Paid"
      return matchesLoan && matchesDateRange && matchesSearch && matchesAmountRange && matchesPaidStatus
    })
  }, [sortedPayments, filterLoan, dateRange, searchTerm, amountRange, showPaidOnly])

  const requestSort = (key) => {
    let direction = "ascending"
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending"
    }
    setSortConfig({ key, direction })
  }

  const exportToCSV = () => {
    const headers = ["Date", "Amount", "Loan", "Status", "Reference"]
    const csvContent = [
      headers.join(","),
      ...filteredPayments.map((payment) =>
        [
          payment.date,
          payment.amount,
          payment.loanName,
          payment.status,
          `REF-${payment.id.toString().padStart(6, "0")}`,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "payment_history.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const resetFilters = () => {
    setFilterLoan("all")
    setDateRange({ from: initialStartDate, to: stableDate })
    setSearchTerm("")
    setAmountRange([0, 10000000])
    setShowPaidOnly(false)
  }

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-lg font-medium">Loading payment data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="bg-destructive/10 p-6 rounded-lg max-w-md">
          <h3 className="text-xl font-bold text-destructive mb-2">Error</h3>
          <p className="text-destructive">{error}</p>
          <Button onClick={fetchData} variant="outline" className="mt-4">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <ClientOnly>
      <div className="min-h-screen bg-gradient-to-br from-background to-background/80">
        <div className="container mx-auto px-4 py-6">
          <header className="mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Payments Dashboard</h1>
                <p className="text-muted-foreground mt-1">Manage and track your payment history</p>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={toggleAutoRefresh} variant="outline" size="sm" className="hidden md:flex">
                  <RefreshCw className={`mr-2 h-4 w-4 ${refreshInterval ? "animate-spin" : ""}`} />
                  {refreshInterval ? "Auto-refreshing" : "Auto-refresh"}
                </Button>
                <Button onClick={exportToCSV} variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Export CSV</span>
                </Button>
                <Button onClick={() => setShowScheduleDialog(true)} className="bg-primary" size="sm">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Schedule Payment</span>
                </Button>
              </div>
            </div>
          </header>

          <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid grid-cols-2 md:grid-cols-3 lg:w-[400px]">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="history">Payment History</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="overflow-hidden border-none shadow-md transition-all hover:shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-500/10 to-blue-600/5 pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full">
                        <DollarSignIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      ZMK {totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">across all loans</p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md transition-all hover:shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-green-500/10 to-green-600/5 pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-medium">Average Payment</CardTitle>
                      <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full">
                        <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ZMK{" "}
                      {averagePayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">per payment</p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md transition-all hover:shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-purple-500/10 to-purple-600/5 pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-medium">Last Payment</CardTitle>
                      <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-full">
                        <CalendarIconSolid className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {paymentHistory.length > 0 ? format(new Date(paymentHistory[0].date), "MMM dd, yyyy") : "N/A"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {paymentHistory.length > 0
                        ? `ZMK ${paymentHistory[0].amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : "N/A"}
                    </p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md transition-all hover:shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-orange-500/10 to-orange-600/5 pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-sm font-medium">Payment Distribution</CardTitle>
                      <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-full">
                        <Wallet className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-center h-[100px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={30}
                            outerRadius={40}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {pieChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <TooltipProvider>
                            <Tooltip
                              content={({ payload }) => {
                                if (payload && payload.length) {
                                  return (
                                    <div className="bg-background border p-2 rounded shadow-md">
                                      <p className="text-sm font-medium">{`${payload[0].name}: ZMK ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                          </TooltipProvider>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-1">
                      {pieChartData.slice(0, 2).map((entry, index) => (
                        <div key={entry.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center">
                            <div
                              className="w-2 h-2 rounded-full mr-2"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="truncate max-w-[100px]">{entry.name}</span>
                          </div>
                          <span className="font-medium">
                            ZMK{" "}
                            {entry.value.toLocaleString(undefined, {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}
                          </span>
                        </div>
                      ))}
                      {pieChartData.length > 2 && (
                        <Button
                          variant="link"
                          size="sm"
                          className="text-xs p-0 h-auto"
                          onClick={() => setActiveTab("analytics")}
                        >
                          View all
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-none shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Payment Trend</CardTitle>
                      <CardDescription>Your payment history over time</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="h-8" onClick={() => setActiveTab("analytics")}>
                        <BarChart2 className="h-4 w-4 mr-2" />
                        <span className="hidden sm:inline">Detailed View</span>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                          dataKey="date"
                          stroke="#9ca3af"
                          fontSize={12}
                          tickFormatter={(value) => {
                            const date = new Date(value)
                            return format(date, "MMM dd")
                          }}
                        />
                        <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `${value.toLocaleString()}`} />
                        <TooltipProvider>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "var(--background)",
                              border: "1px solid var(--border)",
                              borderRadius: "0.375rem",
                              boxShadow: "var(--shadow)",
                            }}
                            formatter={(value) => [
                              `ZMK ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                              "Amount",
                            ]}
                            labelFormatter={(label) => format(new Date(label), "MMMM dd, yyyy")}
                          />
                        </TooltipProvider>
                        <Legend
                          formatter={(value) => <span style={{ fontSize: "12px" }}>{value}</span>}
                          wrapperStyle={{ paddingTop: "10px" }}
                        />
                        {pieChartData.map((entry, index) => (
                          <Bar
                            key={entry.name}
                            dataKey={entry.name}
                            stackId="a"
                            fill={COLORS[index % COLORS.length]}
                            radius={[4, 4, 0, 0]}
                          />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Recent Payments</CardTitle>
                      <CardDescription>Your latest transactions</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="h-8" onClick={() => setActiveTab("history")}>
                      View All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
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
                        {filteredPayments.slice(0, 5).map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell>{format(new Date(payment.date), "MMM dd, yyyy")}</TableCell>
                            <TableCell className="font-medium">
                              ZMK{" "}
                              {payment.amount.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </TableCell>
                            <TableCell>{payment.loanName}</TableCell>
                            <TableCell>
                              <Badge
                                variant={payment.status === "Paid" ? "success" : "destructive"}
                                className="capitalize"
                              >
                                {payment.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card className="border-none shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <CardTitle className="text-xl">Payment History</CardTitle>
                      <CardDescription>Detailed record of all your payments</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative w-full sm:w-auto">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search payments..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-8 h-9 w-full sm:w-[200px] md:w-[300px]"
                        />
                        {searchTerm && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-9 w-9 p-0"
                            onClick={() => setSearchTerm("")}
                          >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Clear search</span>
                          </Button>
                        )}
                      </div>
                      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                        <SheetTrigger asChild>
                          <Button variant="outline" size="sm" className="h-9">
                            <Filter className="h-4 w-4 mr-2" />
                            <span className="hidden sm:inline">Filters</span>
                            {(filterLoan !== "all" ||
                              showPaidOnly ||
                              amountRange[0] > 0 ||
                              amountRange[1] < 10000000 ||
                              dateRange.from !== initialStartDate ||
                              dateRange.to !== stableDate) && (
                              <Badge variant="secondary" className="ml-2 h-5 px-1">
                                <span className="text-xs">Active</span>
                              </Badge>
                            )}
                          </Button>
                        </SheetTrigger>
                        <SheetContent className="sm:max-w-md">
                          <SheetHeader>
                            <SheetTitle>Filter Payments</SheetTitle>
                            <SheetDescription>Refine your payment history view</SheetDescription>
                          </SheetHeader>
                          <div className="grid gap-6 py-6">
                            <div className="space-y-2">
                              <Label htmlFor="loan-filter">Loan Type</Label>
                              <Select value={filterLoan} onValueChange={setFilterLoan}>
                                <SelectTrigger id="loan-filter">
                                  <SelectValue placeholder="Filter by loan" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Loans</SelectItem>
                                  <SelectItem value="1">Personal Loan</SelectItem>
                                  <SelectItem value="2">Business Loan</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Date Range</Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className="w-full justify-start text-left">
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dateRange.from && dateRange.to ? (
                                      <>
                                        {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                                      </>
                                    ) : (
                                      <span>Pick a date range</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    initialFocus
                                    mode="range"
                                    defaultMonth={dateRange.from}
                                    selected={dateRange}
                                    onSelect={(newDateRange) => {
                                      if (newDateRange && newDateRange.from && newDateRange.to) {
                                        setDateRange(newDateRange)
                                      }
                                    }}
                                    numberOfMonths={2}
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                            <div className="space-y-2">
                              <Label>Amount Range</Label>
                              <Slider
                                min={0}
                                max={1000}
                                step={10}
                                value={amountRange}
                                onValueChange={setAmountRange}
                                className="py-4"
                              />
                              <div className="flex justify-between text-sm text-muted-foreground">
                                <span>ZMK {amountRange[0]}</span>
                                <span>ZMK {amountRange[1]}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch id="paid-only" checked={showPaidOnly} onCheckedChange={setShowPaidOnly} />
                              <Label htmlFor="paid-only">Show Paid Only</Label>
                            </div>
                            <div className="flex justify-between mt-4">
                              <Button variant="outline" onClick={resetFilters}>
                                Reset Filters
                              </Button>
                              <Button onClick={() => setFiltersOpen(false)}>Apply Filters</Button>
                            </div>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border overflow-hidden">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead className="w-[120px]">
                              <Button
                                variant="ghost"
                                onClick={() => requestSort("date")}
                                className="flex items-center gap-1 p-0 h-auto font-medium"
                              >
                                Date
                                {sortConfig.key === "date" ? (
                                  sortConfig.direction === "ascending" ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-4 w-4 opacity-50" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => requestSort("amount")}
                                className="flex items-center gap-1 p-0 h-auto font-medium"
                              >
                                Amount
                                {sortConfig.key === "amount" ? (
                                  sortConfig.direction === "ascending" ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-4 w-4 opacity-50" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => requestSort("loanName")}
                                className="flex items-center gap-1 p-0 h-auto font-medium"
                              >
                                Loan
                                {sortConfig.key === "loanName" ? (
                                  sortConfig.direction === "ascending" ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-4 w-4 opacity-50" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                onClick={() => requestSort("status")}
                                className="flex items-center gap-1 p-0 h-auto font-medium"
                              >
                                Status
                                {sortConfig.key === "status" ? (
                                  sortConfig.direction === "ascending" ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-4 w-4 opacity-50" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead className="text-right">Reference</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredPayments.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="h-24 text-center">
                                <div className="flex flex-col items-center justify-center text-muted-foreground">
                                  <p>No payments found</p>
                                  <Button variant="link" onClick={resetFilters} className="mt-2">
                                    Reset filters
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : (
                            filteredPayments.map((payment) => (
                              <TableRow key={payment.id} className="group hover:bg-muted/50">
                                <TableCell className="font-medium">
                                  {format(new Date(payment.date), "MMM dd, yyyy")}
                                </TableCell>
                                <TableCell>
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <span className="font-medium">
                                          ZMK{" "}
                                          {payment.amount.toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          })}
                                        </span>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>
                                          Original amount: ZMK{" "}
                                          {payment.amount.toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          })}
                                        </p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </TableCell>
                                <TableCell>
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button variant="link" className="p-0 h-auto">
                                        {payment.loanName}
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Payment Details</DialogTitle>
                                        <DialogDescription>Detailed information about this payment.</DialogDescription>
                                      </DialogHeader>
                                      <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                          <Label htmlFor="date" className="text-right">
                                            Date
                                          </Label>
                                          <Input id="date" value={payment.date} className="col-span-3" readOnly />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                          <Label htmlFor="amount" className="text-right">
                                            Amount
                                          </Label>
                                          <Input
                                            id="amount"
                                            value={`ZMK ${payment.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                                            className="col-span-3"
                                            readOnly
                                          />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                          <Label htmlFor="loan" className="text-right">
                                            Loan
                                          </Label>
                                          <Input id="loan" value={payment.loanName} className="col-span-3" readOnly />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                          <Label htmlFor="status" className="text-right">
                                            Status
                                          </Label>
                                          <Input id="status" value={payment.status} className="col-span-3" readOnly />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                          <Label htmlFor="reference" className="text-right">
                                            Reference
                                          </Label>
                                          <Input
                                            id="reference"
                                            value={`REF-${payment.id.toString().padStart(6, "0")}`}
                                            className="col-span-3"
                                            readOnly
                                          />
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={payment.status === "Paid" ? "success" : "destructive"}
                                    className="capitalize"
                                  >
                                    {payment.status}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right font-mono text-sm">
                                  {`REF-${payment.id.toString().padStart(6, "0")}`}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                    <div>
                      Showing {filteredPayments.length} of {paymentHistory.length} payments
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={exportToCSV} className="h-8">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl">Payment Distribution</CardTitle>
                        <CardDescription>Breakdown by loan type</CardDescription>
                      </div>
                      <PieChartIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                            labelLine={true}
                          >
                            {pieChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <TooltipProvider>
                            <Tooltip
                              content={({ payload }) => {
                                if (payload && payload.length) {
                                  return (
                                    <div className="bg-background border p-2 rounded shadow-md">
                                      <p className="text-sm font-medium">{`${payload[0].name}`}</p>
                                      <p className="text-sm">{`ZMK ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}</p>
                                      <p className="text-sm">{`${((payload[0].value / totalPaid) * 100).toFixed(1)}% of total`}</p>
                                    </div>
                                  )
                                }
                                return null
                              }}
                            />
                          </TooltipProvider>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      {pieChartData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div
                              className="w-3 h-3 rounded-full mr-2"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span>{entry.name}</span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              ZMK{" "}
                              {entry.value.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {((entry.value / totalPaid) * 100).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl">Payment Trend</CardTitle>
                        <CardDescription>Monthly payment analysis</CardDescription>
                      </div>
                      <BarChart2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis
                            dataKey="date"
                            stroke="#9ca3af"
                            fontSize={12}
                            tickFormatter={(value) => {
                              const date = new Date(value)
                              return format(date, "MMM dd")
                            }}
                          />
                          <YAxis
                            stroke="#9ca3af"
                            fontSize={12}
                            tickFormatter={(value) => `${value.toLocaleString()}`}
                          />
                          <TooltipProvider>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "var(--background)",
                                border: "1px solid var(--border)",
                                borderRadius: "0.375rem",
                                boxShadow: "var(--shadow)",
                              }}
                              formatter={(value) => [
                                `ZMK ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                                "Amount",
                              ]}
                              labelFormatter={(label) => format(new Date(label), "MMMM dd, yyyy")}
                            />
                          </TooltipProvider>
                          <Legend
                            formatter={(value) => <span style={{ fontSize: "12px" }}>{value}</span>}
                            wrapperStyle={{ paddingTop: "10px" }}
                          />
                          {pieChartData.map((entry, index) => (
                            <Bar
                              key={entry.name}
                              dataKey={entry.name}
                              stackId="a"
                              fill={COLORS[index % COLORS.length]}
                              radius={[4, 4, 0, 0]}
                            />
                          ))}
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule a Payment</DialogTitle>
            <DialogDescription>Set up a recurring payment for your loan.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">
                Amount
              </Label>
              <Input
                id="amount"
                type="number"
                value={newScheduledPayment.amount}
                onChange={(e) => setNewScheduledPayment({ ...newScheduledPayment, amount: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="loan" className="text-right">
                Loan
              </Label>
              <Select
                value={newScheduledPayment.loanId}
                onValueChange={(value) => setNewScheduledPayment({ ...newScheduledPayment, loanId: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select loan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Personal Loan</SelectItem>
                  <SelectItem value="2">Business Loan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="frequency" className="text-right">
                Frequency
              </Label>
              <Select
                value={newScheduledPayment.frequency}
                onValueChange={(value) => setNewScheduledPayment({ ...newScheduledPayment, frequency: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Bi-weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="startDate" className="text-right">
                Start Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="col-span-3 justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(newScheduledPayment.startDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={newScheduledPayment.startDate}
                    onSelect={(date) => setNewScheduledPayment({ ...newScheduledPayment, startDate: date })}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="endDate" className="text-right">
                End Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="col-span-3 justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(newScheduledPayment.endDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={newScheduledPayment.endDate}
                    onSelect={(date) => setNewScheduledPayment({ ...newScheduledPayment, endDate: date })}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSchedulePayment} className="bg-primary">
              Schedule Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ClientOnly>
  )
}

