"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Filter,
  Info,
  Wallet,
  Calendar,
  BarChart3,
  PieChartIcon,
  Download,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  Search,
  CheckCircle2,
  XCircle,
  Bell,
  Router,
} from "lucide-react"
import { format, subDays, isAfter } from "date-fns"
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  Area,
  AreaChart,
} from "recharts"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

// Define types
interface Loan {
  id: string | number
  name: string
  amount: number
  interestRate?: number
  dueDate?: string
  status?: string
  paymentDue?: number
  nextPaymentDate?: string
  progress?: number
}

interface Transaction {
  id: string | number
  amount: number
  transactionDate: string
  referenceNumber: string
  type: string
  transactionType?: {
    name: string
  }
  status?: string
  description?: string
}

interface FinancialSummary {
  totalLoans: number
  totalRepaid: number
  totalDisbursed: number
  upcomingPayments: number
}

// Chart colors with gradient definitions
const COLORS = ["#3b82f6", "#22c55e", "#eab308", "#ef4444", "#8b5cf6", "#06b6d4"]
const GRADIENTS = [
  ["#3b82f6", "#60a5fa"],
  ["#22c55e", "#4ade80"],
  ["#eab308", "#facc15"],
  ["#ef4444", "#f87171"],
  ["#8b5cf6", "#a78bfa"],
  ["#06b6d4", "#22d3ee"],
]

// Active shape renderer for pie chart with enhanced styling
const renderActiveShape = (props: any) => {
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
      <text x={cx} y={cy} dy={-20} textAnchor="middle" fill="#888" className="text-xs font-medium">
        {payload.name}
      </text>
      <text x={cx} y={cy} dy={5} textAnchor="middle" fill={fill} className="text-xl font-bold">
        K{value.toLocaleString()}
      </text>
      <text x={cx} y={cy} dy={25} textAnchor="middle" fill="#888" className="text-xs">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        stroke="#fff"
        strokeWidth={2}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
        stroke="#fff"
        strokeWidth={1}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" strokeWidth={1.5} />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text
        x={ex + (cos >= 0 ? 1 : -1) * 12}
        y={ey}
        textAnchor={textAnchor}
        fill="#333"
        className="text-xs font-medium"
      >
        {`K${value.toLocaleString()}`}
      </text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#999" className="text-xs">
        {`(${(percent * 100).toFixed(1)}%)`}
      </text>
    </g>
  )
}

// Generate trend data for the dashboard
const generateTrendData = () => {
  const data = []
  const now = new Date()

  for (let i = 30; i >= 0; i--) {
    const date = subDays(now, i)
    data.push({
      date: format(date, "MMM dd"),
      repayments: Math.floor(Math.random() * 1000) + 500,
      disbursements: Math.floor(Math.random() * 800) + 200,
    })
  }

  return data
}

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border rounded-md shadow-md p-3 text-xs">
        <p className="font-medium mb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span>
              {entry.name}: K{entry.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case "completed":
      case "active":
      case "paid":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "pending":
      case "processing":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "failed":
      case "overdue":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
    }
  }

  const getStatusIcon = () => {
    switch (status.toLowerCase()) {
      case "completed":
      case "active":
      case "paid":
        return <CheckCircle2 className="h-3 w-3 mr-1" />
      case "pending":
      case "processing":
        return <Clock className="h-3 w-3 mr-1" />
      case "failed":
      case "overdue":
        return <XCircle className="h-3 w-3 mr-1" />
      default:
        return <Info className="h-3 w-3 mr-1" />
    }
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor()}`}>
      {getStatusIcon()}
      {status}
    </span>
  )
}

export default function DistributedLoans() {
  // State
  const [activeIndex, setActiveIndex] = useState(0)
  const [transactionsExpanded, setTransactionsExpanded] = useState(false)
  const [loans, setLoans] = useState<Loan[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeView, setActiveView] = useState("chart")
  const [refreshing, setRefreshing] = useState(false)
  const [timeframe, setTimeframe] = useState("month")
  const [showNotifications, setShowNotifications] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [trendData, setTrendData] = useState(generateTrendData())
  const router = useRouter()
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>({
    totalLoans: 0,
    totalRepaid: 0,
    totalDisbursed: 0,
    upcomingPayments: 0,
  })
  const [filterStatus, setFilterStatus] = useState("all")
  const [sortOrder, setSortOrder] = useState("newest")

  // Refs
  const notificationRef = useRef<HTMLDivElement>(null)

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  // Click outside notifications handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Fetch loans data
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        setIsLoading(true)
        const response = await fetch("/api/loans/types", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          // Add cache control to prevent stale data
          cache: "no-cache",
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch loans: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()

        // Process API data to ensure it has all required properties
        const processedData = data.map((loan: any) => ({
          ...loan,
          // Ensure these properties exist with defaults if not provided by API
          progress: loan.progress || calculateProgress(loan),
          paymentDue: loan.paymentDue || calculatePaymentDue(loan),
          nextPaymentDate: loan.nextPaymentDate || calculateNextPaymentDate(loan),
        }))

        setLoans(processedData)
      } catch (error) {
        console.error("Error fetching loans:", error)
        // Fallback data for demo/development
        setLoans([
          {
            id: 1,
            name: "Personal Loan",
            amount: 5000,
            interestRate: 12.5,
            status: "Active",
            paymentDue: 350,
            nextPaymentDate: "2024-04-15",
            progress: 35,
          },
          {
            id: 2,
            name: "Business Loan",
            amount: 12000,
            interestRate: 8.75,
            status: "Active",
            paymentDue: 750,
            nextPaymentDate: "2024-04-10",
            progress: 60,
          },
          {
            id: 3,
            name: "Emergency Loan",
            amount: 2500,
            interestRate: 15,
            status: "Active",
            paymentDue: 200,
            nextPaymentDate: "2024-04-20",
            progress: 25,
          },
          {
            id: 4,
            name: "Education Loan",
            amount: 8000,
            interestRate: 6.5,
            status: "Pending",
            paymentDue: 0,
            nextPaymentDate: "2024-05-01",
            progress: 0,
          },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    // Helper functions to calculate missing data if API doesn't provide it
    const calculateProgress = (loan: any) => {
      // Simple placeholder calculation
      return loan.status === "Active" ? Math.floor(Math.random() * 100) : 0
    }

    const calculatePaymentDue = (loan: any) => {
      // Simple placeholder calculation based on loan amount
      return loan.status === "Active" ? Math.round(loan.amount * 0.05) : 0
    }

    const calculateNextPaymentDate = (loan: any) => {
      // Simple placeholder calculation - next payment in 30 days
      if (loan.status !== "Active") return null
      const date = new Date()
      date.setDate(date.getDate() + 30)
      return format(date, "yyyy-MM-dd")
    }

    fetchLoans()
  }, [])

  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setIsLoading(true)
        const response = await fetch("/api/account-transactions", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          // Add cache control to prevent stale data
          cache: "no-cache",
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch transactions: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()

        // Process API data to ensure it has all required properties
        const processedData = data.map((transaction: any) => ({
          ...transaction,
          // Ensure these properties exist with defaults if not provided by API
          description: transaction.description || getDefaultDescription(transaction),
          status: transaction.status || "Completed",
        }))

        setTransactions(processedData)
      } catch (error) {
        console.error("Error fetching transactions:", error)
        // Fallback data for demo/development
        setTransactions([
          {
            id: 1,
            amount: 500,
            transactionDate: "2024-03-15",
            referenceNumber: "TRX001",
            type: "Repayment",
            status: "Completed",
            description: "Monthly payment for Personal Loan",
          },
          {
            id: 2,
            amount: 750,
            transactionDate: "2024-03-10",
            referenceNumber: "TRX002",
            type: "Disbursement",
            status: "Completed",
            description: "Additional funds for Business Loan",
          },
          {
            id: 3,
            amount: 500,
            transactionDate: "2024-02-15",
            referenceNumber: "TRX003",
            type: "Repayment",
            status: "Completed",
            description: "Monthly payment for Personal Loan",
          },
          {
            id: 4,
            amount: 300,
            transactionDate: "2024-02-10",
            referenceNumber: "TRX004",
            type: "Repayment",
            status: "Pending",
            description: "Partial payment for Emergency Loan",
          },
          {
            id: 5,
            amount: 1000,
            transactionDate: "2024-01-05",
            referenceNumber: "TRX005",
            type: "Disbursement",
            status: "Completed",
            description: "Initial disbursement for Education Loan",
          },
          {
            id: 6,
            amount: 250,
            transactionDate: "2024-01-20",
            referenceNumber: "TRX006",
            type: "Repayment",
            status: "Failed",
            description: "Failed payment attempt for Emergency Loan",
          },
          {
            id: 7,
            amount: 350,
            transactionDate: "2023-12-15",
            referenceNumber: "TRX007",
            type: "Repayment",
            status: "Completed",
            description: "Monthly payment for Personal Loan",
          },
          {
            id: 8,
            amount: 1500,
            transactionDate: "2023-12-01",
            referenceNumber: "TRX008",
            type: "Disbursement",
            status: "Completed",
            description: "Initial disbursement for Business Loan",
          },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    // Helper function to generate a description if API doesn't provide one
    const getDefaultDescription = (transaction: any) => {
      if (transaction.type === "Repayment") {
        return `Payment for loan reference ${transaction.referenceNumber}`
      } else {
        return `Disbursement with reference ${transaction.referenceNumber}`
      }
    }

    fetchTransactions()
  }, [])

  // Calculate financial summary
  useEffect(() => {
    if (loans.length > 0 && transactions.length > 0) {
      const activeLoans = loans.filter((loan) => loan.status === "Active")
      const totalLoans = activeLoans.reduce((sum, loan) => sum + loan.amount, 0)

      const totalRepaid = transactions
        .filter((t) => t.type === "Repayment" && t.status === "Completed")
        .reduce((sum, t) => sum + t.amount, 0)

      const totalDisbursed = transactions
        .filter((t) => t.type === "Disbursement" && t.status === "Completed")
        .reduce((sum, t) => sum + t.amount, 0)

      const upcomingPayments = activeLoans.reduce((sum, loan) => sum + (loan.paymentDue || 0), 0)

      setFinancialSummary({
        totalLoans,
        totalRepaid,
        totalDisbursed,
        upcomingPayments,
      })
    }
  }, [loans, transactions])

  // Handle pie chart hover
  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index)
  }

  // Format loan data for pie chart
  const loanDistribution = loans
    .filter((loan) => loan.status === "Active")
    .map((loan) => ({
      name: loan.name,
      value: loan.amount,
    }))

  // Calculate total loan amount
  const totalLoanAmount = loanDistribution.reduce((sum, item) => sum + item.value, 0)

  // Handle refresh - actually refetch data from APIs
  const handleRefresh = () => {
    setRefreshing(true)

    // Parallel fetch both data sources
    Promise.all([
      fetch("/api/loans/types", { cache: "no-cache" }).then((res) => res.json()),
      fetch("/api/account-transactions", { cache: "no-cache" }).then((res) => res.json()),
    ])
      .then(([loansData, transactionsData]) => {
        // Process loans data
        const processedLoans = loansData.map((loan: any) => ({
          ...loan,
          progress: loan.progress || calculateProgress(loan),
          paymentDue: loan.paymentDue || calculatePaymentDue(loan),
          nextPaymentDate: loan.nextPaymentDate || calculateNextPaymentDate(loan),
        }))

        // Process transactions data
        const processedTransactions = transactionsData.map((transaction: any) => ({
          ...transaction,
          description: transaction.description || getDefaultDescription(transaction),
          status: transaction.status || "Completed",
        }))

        // Update state
        setLoans(processedLoans)
        setTransactions(processedTransactions)
        setTrendData(generateTrendData()) // Refresh trend data too

        // Helper functions (duplicated from above)
        function calculateProgress(loan: any) {
          return loan.status === "Active" ? Math.floor(Math.random() * 100) : 0
        }

        function calculatePaymentDue(loan: any) {
          return loan.status === "Active" ? Math.round(loan.amount * 0.05) : 0
        }

        function calculateNextPaymentDate(loan: any) {
          if (loan.status !== "Active") return null
          const date = new Date()
          date.setDate(date.getDate() + 30)
          return format(date, "yyyy-MM-dd")
        }

        function getDefaultDescription(transaction: any) {
          if (transaction.type === "Repayment") {
            return `Payment for loan reference ${transaction.referenceNumber}`
          } else {
            return `Disbursement with reference ${transaction.referenceNumber}`
          }
        }
      })
      .catch((error) => {
        console.error("Error refreshing data:", error)
      })
      .finally(() => {
        setRefreshing(false)
      })
  }

  // Filter transactions based on search and status
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      searchQuery === "" ||
      (transaction.referenceNumber && transaction.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (transaction.type && transaction.type.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (transaction.description && transaction.description.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus =
      filterStatus === "all" || (transaction.status && transaction.status.toLowerCase() === filterStatus.toLowerCase())

    return matchesSearch && matchesStatus
  })

  // Sort transactions
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    const dateA = new Date(a.transactionDate).getTime()
    const dateB = new Date(b.transactionDate).getTime()

    if (sortOrder === "newest") {
      return dateB - dateA
    } else if (sortOrder === "oldest") {
      return dateA - dateB
    } else if (sortOrder === "highest") {
      return b.amount - a.amount
    } else {
      return a.amount - b.amount
    }
  })

  // Get recent transactions for notification
  const recentTransactions = transactions
    .filter((t) => isAfter(new Date(t.transactionDate), subDays(new Date(), 7)))
    .slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Header with dark mode toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Financial Overview</h2>
          <p className="text-sm text-muted-foreground">Monitor your loans and recent transactions</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center space-x-2">
            <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
            <Label htmlFor="dark-mode" className="text-xs">
              Dark Mode
            </Label>
          </div>

          <div className="relative" ref={notificationRef}>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 relative"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="h-4 w-4" />
              {recentTransactions.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] text-white flex items-center justify-center">
                  {recentTransactions.length}
                </span>
              )}
            </Button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-80 bg-background border rounded-lg shadow-lg z-50"
                >
                  <div className="p-3 border-b">
                    <h3 className="font-medium">Recent Notifications</h3>
                  </div>
                  <div className="max-h-80 overflow-auto">
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((transaction) => (
                        <div key={transaction.id} className="p-3 border-b hover:bg-muted/50">
                          <div className="flex items-start gap-3">
                            <div
                              className={cn(
                                "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full",
                                transaction.type === "Repayment"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                              )}
                            >
                              {transaction.type === "Repayment" ? (
                                <ArrowUp className="h-4 w-4" />
                              ) : (
                                <ArrowDown className="h-4 w-4" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium">
                                {transaction.type} {transaction.status}
                              </p>
                              <p className="text-xs text-muted-foreground">{transaction.description}</p>
                              <p className="text-xs mt-1">
                                {format(new Date(transaction.transactionDate), "dd MMM, yyyy")}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-muted-foreground">
                        <p>No recent notifications</p>
                      </div>
                    )}
                  </div>
                  <div className="p-2 border-t">
                    <Button variant="ghost" size="sm" className="w-full text-xs">
                      View All Notifications
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Total Active Loans</p>
              <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-full">
                <CreditCard className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <p className="text-2xl font-bold">K{financialSummary.totalLoans.toLocaleString()}</p>
            <div className="mt-2 flex items-center text-xs text-blue-600 dark:text-blue-400">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+5.2% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/40 dark:to-green-900/20 border-green-200 dark:border-green-800">
          <CardContent className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Repaid</p>
              <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-full">
                <ArrowUp className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <p className="text-2xl font-bold">K{financialSummary.totalRepaid.toLocaleString()}</p>
            <div className="mt-2 flex items-center text-xs text-green-600 dark:text-green-400">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+12.3% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/40 dark:to-purple-900/20 border-purple-200 dark:border-purple-800">
          <CardContent className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Total Disbursed</p>
              <div className="bg-purple-100 dark:bg-purple-900/50 p-2 rounded-full">
                <ArrowDown className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <p className="text-2xl font-bold">K{financialSummary.totalDisbursed.toLocaleString()}</p>
            <div className="mt-2 flex items-center text-xs text-purple-600 dark:text-purple-400">
              <TrendingDown className="h-3 w-3 mr-1" />
              <span>-3.7% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/40 dark:to-amber-900/20 border-amber-200 dark:border-amber-800">
          <CardContent className="p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Upcoming Payments</p>
              <div className="bg-amber-100 dark:bg-amber-900/50 p-2 rounded-full">
                <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <p className="text-2xl font-bold">K{financialSummary.upcomingPayments.toLocaleString()}</p>
            <div className="mt-2 flex items-center text-xs text-amber-600 dark:text-amber-400">
              <Clock className="h-3 w-3 mr-1" />
              <span>Due within 30 days</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Financial Trends</CardTitle>
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-[120px] h-8 text-xs">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Last Week</SelectItem>
                <SelectItem value="month">Last Month</SelectItem>
                <SelectItem value="quarter">Last Quarter</SelectItem>
                <SelectItem value="year">Last Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <CardDescription>Overview of repayments and disbursements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorRepayments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorDisbursements" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="repayments"
                  name="Repayments"
                  stroke="#22c55e"
                  fillOpacity={1}
                  fill="url(#colorRepayments)"
                />
                <Area
                  type="monotone"
                  dataKey="disbursements"
                  name="Disbursements"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorDisbursements)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Loan Distribution Card */}
        <Card className="overflow-hidden">
          <CardHeader className="space-y-1 pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Loan Distribution</CardTitle>
              <div className="flex items-center gap-1">
                <Button
                  variant={activeView === "chart" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setActiveView("chart")}
                >
                  <PieChartIcon className="h-4 w-4" />
                  <span className="sr-only">Chart View</span>
                </Button>
                <Button
                  variant={activeView === "list" ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setActiveView("list")}
                >
                  <BarChart3 className="h-4 w-4" />
                  <span className="sr-only">List View</span>
                </Button>
              </div>
            </div>
            <CardDescription>
              Total outstanding: <span className="font-medium">K{totalLoanAmount.toLocaleString()}</span>
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-2">
            {isLoading ? (
              <div className="space-y-4">
                <div className="flex justify-center py-8">
                  <Skeleton className="h-[200px] w-[200px] rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              </div>
            ) : loanDistribution.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="bg-muted rounded-full p-3 mb-4">
                  <CreditCard className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No active loans</h3>
                <p className="text-muted-foreground max-w-md mb-6">You don't have any active loans at the moment.</p>
                <Button
                onClick={()=>router.push('/Dashboards/Member/Apply')}
                >Apply for a Loan</Button>
              </div>
            ) : (
              <>
                {activeView === "chart" ? (
                  <div className="h-[250px] sm:h-[280px] w-full">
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
                          paddingAngle={2}
                          dataKey="value"
                          onMouseEnter={onPieEnter}
                        >
                          {loanDistribution.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                              stroke="#fff"
                              strokeWidth={1}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    {loanDistribution.map((loan, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="font-medium">{loan.name}</span>
                          </div>
                          <span>K{loan.value.toLocaleString()}</span>
                        </div>
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(loan.value / totalLoanAmount) * 100}%`,
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6">
                  <h4 className="text-sm font-medium mb-2">Active Loans</h4>
                  <div className="space-y-4">
                    {loans
                      .filter((loan) => loan.status === "Active")
                      .map((loan, index) => (
                        <motion.div
                          key={loan.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              />
                              <span className="font-medium">{loan.name}</span>
                            </div>
                            <StatusBadge status={loan.status || "Active"} />
                          </div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Progress</span>
                            <span>{loan.progress || 0}%</span>
                          </div>
                          <Progress value={loan.progress || 0} className="h-2" />
                          <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                            <div>
                              <p className="text-muted-foreground">Next Payment</p>
                              <p className="font-medium">K{loan.paymentDue?.toLocaleString() || 0}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Due Date</p>
                              <p className="font-medium">
                                {loan.nextPaymentDate ? format(new Date(loan.nextPaymentDate), "dd MMM, yyyy") : "N/A"}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>

          <CardFooter className="border-t bg-muted/50 px-6 py-3">
            <div className="flex items-center justify-between w-full">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                      <Info className="h-3.5 w-3.5" />
                      <span>Loan Details</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">View detailed information about your loans</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                <span>View All Loans</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardFooter>
        </Card>

        {/* Transactions Card */}
        <Card className="overflow-hidden">
          <CardHeader className="space-y-1 pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Recent Transactions</CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 gap-1.5">
                    <Filter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:inline-block">Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <div className="p-2">
                    <p className="text-xs font-medium mb-2">Status</p>
                    <div className="grid grid-cols-2 gap-1">
                      <Button
                        variant={filterStatus === "all" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setFilterStatus("all")}
                      >
                        All
                      </Button>
                      <Button
                        variant={filterStatus === "completed" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setFilterStatus("completed")}
                      >
                        Completed
                      </Button>
                      <Button
                        variant={filterStatus === "pending" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setFilterStatus("pending")}
                      >
                        Pending
                      </Button>
                      <Button
                        variant={filterStatus === "failed" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setFilterStatus("failed")}
                      >
                        Failed
                      </Button>
                    </div>

                    <p className="text-xs font-medium mt-3 mb-2">Sort By</p>
                    <div className="grid grid-cols-2 gap-1">
                      <Button
                        variant={sortOrder === "newest" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setSortOrder("newest")}
                      >
                        Newest
                      </Button>
                      <Button
                        variant={sortOrder === "oldest" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setSortOrder("oldest")}
                      >
                        Oldest
                      </Button>
                      <Button
                        variant={sortOrder === "highest" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setSortOrder("highest")}
                      >
                        Highest
                      </Button>
                      <Button
                        variant={sortOrder === "lowest" ? "secondary" : "ghost"}
                        size="sm"
                        className="text-xs h-8 justify-start"
                        onClick={() => setSortOrder("lowest")}
                      >
                        Lowest
                      </Button>
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <CardDescription>Your latest financial activities</CardDescription>
          </CardHeader>

          <div className="px-6 pb-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search transactions..."
                className="w-full rounded-md border border-input pl-8 pr-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <CardContent className="pt-2">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : sortedTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="bg-muted rounded-full p-3 mb-4">
                  <Wallet className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No transactions found</h3>
                <p className="text-muted-foreground max-w-md mb-6">
                  {searchQuery
                    ? "Try adjusting your search or filters"
                    : "Your recent financial activities will appear here."}
                </p>
              </div>
            ) : (
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4 h-auto">
                  <TabsTrigger value="all" className="text-xs sm:text-sm py-1.5">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="repayments" className="text-xs sm:text-sm py-1.5">
                    Repayments
                  </TabsTrigger>
                  <TabsTrigger value="disbursements" className="text-xs sm:text-sm py-1.5">
                    Disbursements
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-0">
                  <ScrollArea className="h-[250px] sm:h-[280px] pr-4">
                    <div className="space-y-1">
                      {sortedTransactions.slice(0, transactionsExpanded ? undefined : 5).map((transaction) => (
                        <motion.div
                          key={transaction.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="group p-2 sm:p-3 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                              <div
                                className={cn(
                                  "flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-full",
                                  transaction.type === "Repayment"
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                                )}
                              >
                                {transaction.type === "Repayment" ? (
                                  <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4" />
                                ) : (
                                  <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium leading-none truncate">
                                    {transaction.type || "Transaction"}
                                  </p>
                                  <Badge variant="outline" className="hidden group-hover:inline-flex text-xs h-5">
                                    {transaction.status || "Processed"}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                  <Calendar className="h-3 w-3 text-muted-foreground" />
                                  <p className="text-xs text-muted-foreground truncate">
                                    {transaction.transactionDate
                                      ? format(new Date(transaction.transactionDate), "dd MMM, yyyy")
                                      : "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <p
                                      className={cn(
                                        "text-sm font-medium cursor-help",
                                        transaction.type === "Repayment"
                                          ? "text-green-600 dark:text-green-400"
                                          : "text-blue-600 dark:text-blue-400",
                                      )}
                                    >
                                      {transaction.type === "Repayment" }K
                                      {Math.abs(transaction.amount).toFixed(2)}
                                    </p>
                                  </TooltipTrigger>
                                  <TooltipContent side="left">
                                    <div className="text-xs space-y-1">
                                      <p>Reference: {transaction.referenceNumber || "N/A"}</p>
                                      <p>Type: {transaction.transactionType?.name || transaction.type || "N/A"}</p>
                                      <p>
                                        Date:{" "}
                                        {transaction.transactionDate
                                          ? format(new Date(transaction.transactionDate), "dd MMM, yyyy")
                                          : "N/A"}
                                      </p>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <p className="text-xs text-muted-foreground mt-1">
                                Ref: {transaction.referenceNumber?.substring(0, 8) || "N/A"}
                              </p>
                            </div>
                          </div>
                          <Separator className="mt-3" />
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="repayments" className="mt-0">
                  <ScrollArea className="h-[250px] sm:h-[280px] pr-4">
                    <div className="space-y-1">
                      {sortedTransactions
                        .filter((t) => t.type === "Repayment")
                        .slice(0, transactionsExpanded ? undefined : 5)
                        .map((transaction) => (
                          <motion.div
                            key={transaction.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group p-2 sm:p-3 rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                <div className="flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                  <ArrowUp className="h-3 w-3 sm:h-4 sm:w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium leading-none truncate">
                                      {transaction.type || "Transaction"}
                                    </p>
                                    <Badge variant="outline" className="hidden group-hover:inline-flex text-xs h-5">
                                      {transaction.status || "Processed"}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1 truncate">
                                    {transaction.description || "Transaction details"}
                                  </p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground truncate">
                                      {transaction.transactionDate
                                        ? format(new Date(transaction.transactionDate), "dd MMM, yyyy")
                                        : "N/A"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                                  +K{transaction.amount ? Math.abs(transaction.amount).toFixed(2) : "0.00"}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Ref: {transaction.referenceNumber?.substring(0, 8) || "N/A"}
                                </p>
                              </div>
                            </div>
                            <Separator className="mt-3" />
                          </motion.div>
                        ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="disbursements" className="mt-0">
                  <ScrollArea className="h-[250px] sm:h-[280px] pr-4">
                    <div className="space-y-1">
                      {sortedTransactions
                        .filter((t) => t.type === "Disbursement")
                        .slice(0, transactionsExpanded ? undefined : 5)
                        .map((transaction) => (
                          <motion.div
                            key={transaction.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group p-2 sm:p-3 rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                                <div className="flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                  <ArrowDown className="h-3 w-3 sm:h-4 sm:w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium leading-none truncate">
                                      {transaction.type || "Transaction"}
                                    </p>
                                    <Badge variant="outline" className="hidden group-hover:inline-flex text-xs h-5">
                                      {transaction.status || "Processed"}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground mt-1 truncate">
                                    {transaction.description || "Transaction details"}
                                  </p>
                                  <div className="flex items-center gap-1 mt-1">
                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground truncate">
                                      {transaction.transactionDate
                                        ? format(new Date(transaction.transactionDate), "dd MMM, yyyy")
                                        : "N/A"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                  -K{transaction.amount ? Math.abs(transaction.amount).toFixed(2) : "0.00"}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Ref: {transaction.referenceNumber?.substring(0, 8) || "N/A"}
                                </p>
                              </div>
                            </div>
                            <Separator className="mt-3" />
                          </motion.div>
                        ))}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>

          {sortedTransactions.length > 5 && (
            <CardFooter className="border-t bg-muted/50 px-6 py-3">
              <Button variant="ghost" className="w-full" onClick={() => setTransactionsExpanded(!transactionsExpanded)}>
                <span className="text-sm">
                  {transactionsExpanded ? (
                    <>
                      Show Less
                      <ChevronUp className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Show More
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </>
                  )}
                </span>
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  )
}

