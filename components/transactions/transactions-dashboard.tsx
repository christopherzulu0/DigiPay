"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  ChevronDown,
  CreditCard,
  Download,
  FileText,
  Filter,
  Layers,
  LayoutDashboard,
  LineChart,
  ListFilter,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sliders,
  Tag,
  Wallet,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { TransactionsList } from "@/components/transactions/transactions-list"
import { TransactionFilters } from "@/components/transactions/transaction-filters"
import { TransactionCategories } from "@/components/transactions/transaction-categories"
import { TransactionTrends } from "@/components/transactions/transaction-trends"
import { TransactionVolume } from "@/components/transactions/transaction-volume"
import { TransactionMap } from "@/components/transactions/transaction-map"
import { TransactionCalendar } from "@/components/transactions/transaction-calendar"
import { TransactionExport } from "@/components/transactions/transaction-export"
import { TransactionCreate } from "@/components/transactions/transaction-create"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useToast } from "@/hooks/use-toast"
import { formatCurrency } from "@/lib/utils"

const getTypeIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'contribution':
      return <ArrowUpRight className="h-5 w-5 text-green-500" />
    case 'withdrawal':
      return <ArrowDownRight className="h-5 w-5 text-red-500" />
    case 'loan repayment':
      return <CreditCard className="h-5 w-5 text-blue-500" />
    case 'loan disbursement':
      return <Wallet className="h-5 w-5 text-purple-500" />
    default:
      return <FileText className="h-5 w-5 text-gray-500" />
  }
}

interface Transaction {
  id: string
  transactionDate: string
  amount: number
  status: string
  transactionType: {
    name: string
  }
  cooperative: {
    name: string
  } | null
  cooperativeMember: {
    name: string
  } | null
}

interface TransactionStats {
  totalTransactions: number
  totalVolume: number
  successRate: number
  pendingAmount: number
  averageTransaction: number
  transactionGrowth: number
}

interface TransactionInsight {
  id: string
  title: string
  description: string
  type: 'positive' | 'warning' | 'negative'
  icon: React.ReactNode
}

interface TransactionFilters {
  dateRange: { from: null; to: null }
  category: string
  type: string
  status: string
  amount: { min: number; max: number }
  search: string
}

export function TransactionsDashboard() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")
  const [activeView, setActiveView] = useState("cards")
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [stats, setStats] = useState<TransactionStats>({
    totalTransactions: 0,
    totalVolume: 0,
    successRate: 0,
    pendingAmount: 0,
    averageTransaction: 0,
    transactionGrowth: 0,
  })
  const [insights, setInsights] = useState<TransactionInsight[]>([])
  const [filters, setFilters] = useState<TransactionFilters>({
    dateRange: { from: null, to: null },
    category: "all",
    type: "all",
    status: "all",
    amount: { min: 0, max: 1000000 },
    search: "",
  })

  const fetchTransactions = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/transactions')
      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }
      const data = await response.json()
      setTransactions(data.transactions)
      
      // Calculate stats
      const totalVolume = data.transactions.reduce((sum: number, tx: Transaction) => sum + tx.amount, 0)
      const successfulTransactions = data.transactions.filter((tx: Transaction) => tx.status === 'COMPLETED').length
      const pendingAmount = data.transactions
        .filter((tx: Transaction) => tx.status === 'PENDING')
        .reduce((sum: number, tx: Transaction) => sum + tx.amount, 0)
      const averageTransaction = totalVolume / data.transactions.length || 0
      
      // Calculate transaction growth (comparing with previous month)
      const currentMonth = new Date().getMonth()
      const previousMonth = currentMonth - 1
      const currentMonthTransactions = data.transactions.filter((tx: Transaction) => 
        new Date(tx.transactionDate).getMonth() === currentMonth
      )
      const previousMonthTransactions = data.transactions.filter((tx: Transaction) => 
        new Date(tx.transactionDate).getMonth() === previousMonth
      )
      const currentMonthVolume = currentMonthTransactions.reduce((sum: number, tx: Transaction) => sum + tx.amount, 0)
      const previousMonthVolume = previousMonthTransactions.reduce((sum: number, tx: Transaction) => sum + tx.amount, 0)
      const transactionGrowth = previousMonthVolume ? ((currentMonthVolume - previousMonthVolume) / previousMonthVolume) * 100 : 0
      
      setStats({
        totalTransactions: data.transactions.length,
        totalVolume,
        successRate: (successfulTransactions / data.transactions.length) * 100,
        pendingAmount,
        averageTransaction,
        transactionGrowth,
      })

      // Generate insights
      const newInsights: TransactionInsight[] = []
      
      // Check for increased contribution activity
      const currentMonthContributions = currentMonthTransactions.filter((tx: Transaction) => 
        tx.transactionType.name === 'contribution'
      ).length
      const previousMonthContributions = previousMonthTransactions.filter((tx: Transaction) => 
        tx.transactionType.name === 'contribution'
      ).length
      
      if (currentMonthContributions > previousMonthContributions) {
        const growth = ((currentMonthContributions - previousMonthContributions) / previousMonthContributions) * 100
        newInsights.push({
          id: 'insight1',
          title: 'Increased Contribution Activity',
          description: `Your monthly contributions have increased by ${growth.toFixed(1)}% compared to last month.`,
          type: 'positive',
          icon: <ArrowUpRight className="h-4 w-4 text-green-500" />
        })
      }

      // Check for pending transactions
      const pendingTransactions = data.transactions.filter((tx: Transaction) => tx.status === 'PENDING')
      if (pendingTransactions.length > 0) {
        newInsights.push({
          id: 'insight2',
          title: 'Pending Transactions',
          description: `You have ${pendingTransactions.length} pending transaction(s) awaiting processing.`,
          type: 'warning',
          icon: <Calendar className="h-4 w-4 text-yellow-500" />
        })
      }

      // Check for unusual withdrawal activity
      const recentWithdrawals = data.transactions.filter((tx: Transaction) => 
        tx.transactionType.name === 'withdrawal' && 
        new Date(tx.transactionDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      )
      if (recentWithdrawals.length > 3) {
        newInsights.push({
          id: 'insight3',
          title: 'Unusual Withdrawal Activity',
          description: `There were ${recentWithdrawals.length} withdrawals in the past week, which is higher than usual.`,
          type: 'negative',
          icon: <ArrowDownRight className="h-4 w-4 text-red-500" />
        })
      }

      setInsights(newInsights)
    } catch (error) {
      console.error('Error fetching transactions:', error)
      toast({
        title: "Error",
        description: "Failed to fetch transactions",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const handleFilterChange = (newFilters: Partial<TransactionFilters>) => {
    setFilters((prev: TransactionFilters) => ({
      ...prev,
      ...newFilters,
      dateRange: { from: null, to: null },
      amount: newFilters.amount ? { ...prev.amount, ...newFilters.amount } : prev.amount,
    }))
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchTransactions()
      setIsRefreshing(false)
      toast({
        title: "Data refreshed",
        description: "Transaction data has been updated",
      })
  }

  const handleTabChange = (value: string) => {
    setIsLoading(true)
    setActiveTab(value)
    setTimeout(() => {
      setIsLoading(false)
    }, 800)
  }

  const handleExport = async () => {
    try {
      const response = await fetch('/api/transactions/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      })
      
      if (!response.ok) {
        throw new Error('Failed to export transactions')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'transactions.csv'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast({
        title: "Success",
        description: "Transactions exported successfully",
      })
    } catch (error) {
      console.error('Error exporting transactions:', error)
      toast({
        title: "Error",
        description: "Failed to export transactions",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Transactions
          </h2>
          <p className="text-muted-foreground">Manage and analyze all your financial transactions in one place</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-1" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button variant="outline" size="sm" className="h-9 gap-1" onClick={() => setIsExportOpen(true)}>
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button
            size="sm"
            className="h-9 gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Transaction</span>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9 md:hidden">
                <Sliders className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Dashboard Settings</SheetTitle>
                <SheetDescription>Customize your transaction dashboard view</SheetDescription>
              </SheetHeader>
              <div className="py-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">View Options</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={activeView === "cards" ? "default" : "outline"}
                      size="sm"
                      className="justify-start"
                      onClick={() => setActiveView("cards")}
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Cards
                    </Button>
                    <Button
                      variant={activeView === "table" ? "default" : "outline"}
                      size="sm"
                      className="justify-start"
                      onClick={() => setActiveView("table")}
                    >
                      <Layers className="mr-2 h-4 w-4" />
                      Table
                    </Button>
                    <Button
                      variant={activeView === "calendar" ? "default" : "outline"}
                      size="sm"
                      className="justify-start"
                      onClick={() => setActiveView("calendar")}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      Calendar
                    </Button>
                    <Button
                      variant={activeView === "map" ? "default" : "outline"}
                      size="sm"
                      className="justify-start"
                      onClick={() => setActiveView("map")}
                    >
                      <LineChart className="mr-2 h-4 w-4" />
                      Analytics
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Quick Filters</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm">
                      Today
                    </Button>
                    <Button variant="outline" size="sm">
                      This Week
                    </Button>
                    <Button variant="outline" size="sm">
                      This Month
                    </Button>
                    <Button variant="outline" size="sm">
                      Custom...
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Tabs defaultValue="overview" value={activeTab} onValueChange={handleTabChange} className="w-full">
          <div className="flex items-center justify-between mb-4">
            <TabsList className="bg-muted/60 p-1">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950"
              >
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="all" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950">
                <Layers className="h-4 w-4 mr-2" />
                All Transactions
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
             
            </TabsList>
            <div className="hidden md:flex items-center gap-2">
              <TransactionFilters filters={filters} onFilterChange={handleFilterChange} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 gap-1">
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">View</span>
                    <ChevronDown className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>View Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setActiveView("cards")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Card View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setActiveView("table")}>
                    <Layers className="mr-2 h-4 w-4" />
                    Table View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setActiveView("calendar")}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Calendar View
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setActiveView("map")}>
                    <LineChart className="mr-2 h-4 w-4" />
                    Analytics View
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value="overview" className="mt-0 space-y-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Total Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-24" /> : <div className="text-2xl font-bold">{stats.totalTransactions}</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className={`text-xs font-normal ${
                                stats.transactionGrowth >= 0
                                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                              }`}
                            >
                              {stats.transactionGrowth >= 0 ? (
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {Math.abs(stats.transactionGrowth).toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">vs last month</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Total Volume</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-28" /> : <div className="text-2xl font-bold">{formatCurrency(stats.totalVolume)}</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className={`text-xs font-normal ${
                                stats.transactionGrowth >= 0
                                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                              }`}
                            >
                              {stats.transactionGrowth >= 0 ? (
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                              ) : (
                              <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {Math.abs(stats.transactionGrowth).toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">vs last month</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-16" /> : <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className="text-xs font-normal bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                            >
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              {stats.successRate.toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">successful transactions</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Pending Amount</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-24" /> : <div className="text-2xl font-bold">{formatCurrency(stats.pendingAmount)}</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className="text-xs font-normal bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800"
                            >
                              <Tag className="h-3 w-3 mr-1" />
                              {transactions.filter(tx => tx.status === 'PENDING').length} txns
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">awaiting processing</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                  <Card className="overflow-hidden border-0 shadow-md lg:col-span-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Volume</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View All</DropdownMenuItem>
                          <DropdownMenuItem>By Category</DropdownMenuItem>
                          <DropdownMenuItem>By Type</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Export Data</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <TransactionVolume />
                      )}
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md lg:col-span-3 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Categories</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View All</DropdownMenuItem>
                          <DropdownMenuItem>Last 7 Days</DropdownMenuItem>
                          <DropdownMenuItem>Last 30 Days</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Export Data</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <TransactionCategories />
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Recent Transactions</CardTitle>
                      <Button variant="ghost" size="sm" className="h-8 gap-1">
                        <span className="text-xs">View All</span>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6 space-y-4">
                          {Array(5)
                            .fill(0)
                            .map((_, i) => (
                              <div key={i} className="flex items-center gap-4">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="space-y-2">
                                  <Skeleton className="h-4 w-32" />
                                  <Skeleton className="h-3 w-24" />
                                </div>
                                <Skeleton className="h-4 w-16 ml-auto" />
                              </div>
                            ))}
                        </div>
                      ) : (
                        <div className="divide-y">
                          {transactions.slice(0, 5).map((tx) => (
                            <div
                              key={tx.id}
                              className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                                {getTypeIcon(tx.transactionType.name)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium truncate">{tx.transactionType.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(tx.transactionDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium">{formatCurrency(tx.amount)}</p>
                                <Badge
                                  variant="outline"
                                  className={`text-xs ${
                                    tx.status === "COMPLETED"
                                      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                      : tx.status === "PENDING"
                                      ? "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-400 dark:border-yellow-800"
                                      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                                  }`}
                                >
                                  {tx.status}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="border-t p-3 bg-muted/20">
                      <Button variant="ghost" size="sm" className="w-full gap-1">
                        View All Transactions
                        <ChevronDown className="h-3.5 w-3.5" />
                      </Button>
                    </CardFooter>
                  </Card>

                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Trends</CardTitle>
                      <Button variant="ghost" size="sm" className="h-8 gap-1">
                        <span className="text-xs">This Month</span>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <TransactionTrends />
                      )}
                    </CardContent>
                  </Card>

                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Insights</CardTitle>
                      <Button variant="ghost" size="sm" className="h-8 gap-1">
                        <span className="text-xs">All Insights</span>
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6 space-y-4">
                          {Array(3)
                            .fill(0)
                            .map((_, i) => (
                              <div key={i} className="space-y-2">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-2/3" />
                              </div>
                            ))}
                        </div>
                      ) : (
                        <div className="divide-y">
                          {insights.map((insight) => (
                            <div key={insight.id} className="p-4 hover:bg-muted/50 transition-colors">
                              <div className="flex items-start gap-3">
                                <div
                                  className={`mt-0.5 p-1.5 rounded-full ${
                                    insight.type === "positive"
                                      ? "bg-green-50 dark:bg-green-950"
                                      : insight.type === "warning"
                                        ? "bg-yellow-50 dark:bg-yellow-950"
                                        : "bg-red-50 dark:bg-red-950"
                                  }`}
                                >
                                  {insight.icon}
                                </div>
                                <div>
                                  <h4 className="text-sm font-medium">{insight.title}</h4>
                                  <p className="text-xs text-muted-foreground mt-1">{insight.description}</p>
                                  <button className="text-xs font-medium text-primary mt-2 flex items-center gap-1">
                                    View Details
                                    <ChevronDown className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="border-t p-3 bg-muted/20">
                      <Button variant="ghost" size="sm" className="w-full gap-1">
                        View All Insights
                        <ChevronDown className="h-3.5 w-3.5" />
                      </Button>
                    </CardFooter>
                  </Card>
                </div>

                <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                  <CardHeader className="border-b bg-muted/30">
                    <div className="flex items-center justify-between">
                      <CardTitle>Recent Transactions</CardTitle>
                      <div className="flex items-center gap-2">
                        <div className="relative w-64">
                          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            type="search"
                            placeholder="Search transactions..."
                            className="pl-8 h-9 md:w-64 lg:w-80"
                            value={filters.search}
                            onChange={(e) => handleFilterChange({ search: e.target.value })}
                          />
                        </div>
                        <Button variant="outline" size="sm" className="h-9 gap-1">
                          <Filter className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Filter</span>
                        </Button>
                        <Button variant="outline" size="sm" className="h-9 gap-1">
                          <FileText className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Export</span>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading ? (
                      <div className="p-6 flex items-center justify-center h-96">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : (
                      <TransactionsList activeTab="all" filters={filters} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="all" className="mt-0 space-y-6">
                <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                  <CardHeader className="border-b bg-muted/30">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <CardTitle>All Transactions</CardTitle>
                        <CardDescription>View and manage all your financial transactions</CardDescription>
                      </div>
                    
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading ? (
                      <div className="p-6 flex items-center justify-center h-96">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    ) : (
                      <TransactionsList activeTab="all" filters={filters} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="mt-0 space-y-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Transaction Volume</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-28" /> : <div className="text-2xl font-bold">{formatCurrency(stats.totalVolume)}</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className={`text-xs font-normal ${
                                stats.transactionGrowth >= 0
                                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                              }`}
                            >
                              {stats.transactionGrowth >= 0 ? (
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {Math.abs(stats.transactionGrowth).toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">vs last month</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Average Transaction</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <Skeleton className="h-7 w-24" />
                      ) : (
                        <div className="text-2xl font-bold">{formatCurrency(stats.averageTransaction)}</div>
                      )}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className={`text-xs font-normal ${
                                stats.transactionGrowth >= 0
                                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                              }`}
                            >
                              {stats.transactionGrowth >= 0 ? (
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                              ) : (
                              <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {Math.abs(stats.transactionGrowth).toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">vs last month</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Transaction Growth</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? <Skeleton className="h-7 w-16" /> : <div className="text-2xl font-bold">{stats.transactionGrowth >= 0 ? '+' : ''}{stats.transactionGrowth.toFixed(1)}%</div>}
                      <div className="flex items-center mt-1">
                        {isLoading ? (
                          <Skeleton className="h-4 w-16" />
                        ) : (
                          <>
                            <Badge
                              variant="outline"
                              className={`text-xs font-normal ${
                                stats.transactionGrowth >= 0
                                  ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800"
                                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                              }`}
                            >
                              {stats.transactionGrowth >= 0 ? (
                              <ArrowUpRight className="h-3 w-3 mr-1" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {Math.abs(stats.transactionGrowth).toFixed(1)}%
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-2">vs last month</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                  <Card className="overflow-hidden border-0 shadow-md lg:col-span-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Volume Over Time</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 gap-1">
                            <span className="text-xs">Last 6 Months</span>
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Last 30 Days</DropdownMenuItem>
                          <DropdownMenuItem>Last 3 Months</DropdownMenuItem>
                          <DropdownMenuItem>Last 6 Months</DropdownMenuItem>
                          <DropdownMenuItem>Last Year</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Custom Range</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <TransactionVolume />
                      )}
                    </CardContent>
                  </Card>
                  <Card className="overflow-hidden border-0 shadow-md lg:col-span-3 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                      <CardTitle className="text-base font-medium">Transaction Map</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 gap-1">
                            <span className="text-xs">This Month</span>
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Today</DropdownMenuItem>
                          <DropdownMenuItem>This Week</DropdownMenuItem>
                          <DropdownMenuItem>This Month</DropdownMenuItem>
                          <DropdownMenuItem>This Quarter</DropdownMenuItem>
                          <DropdownMenuItem>This Year</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Custom Range</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="p-0">
                      {isLoading ? (
                        <div className="p-6">
                          <Skeleton className="h-[300px] w-full" />
                        </div>
                      ) : (
                        <TransactionMap />
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card className="overflow-hidden border-0 shadow-md bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 border-b">
                    <CardTitle className="text-base font-medium">Transaction Calendar</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 gap-1">
                          <span className="text-xs">This Month</span>
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Previous Month</DropdownMenuItem>
                        <DropdownMenuItem>This Month</DropdownMenuItem>
                        <DropdownMenuItem>Next Month</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>Custom Range</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading ? (
                      <div className="p-6">
                        <Skeleton className="h-[400px] w-full" />
                      </div>
                    ) : (
                      <TransactionCalendar />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </div>

      <TransactionExport isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
      <TransactionCreate isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  )
}

