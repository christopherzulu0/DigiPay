"use client"

import React, { useState } from 'react'
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import { Users, FileCheck, CreditCard, PiggyBank, Settings, Menu, Download, RefreshCw, ChevronUp, ChevronDown, ArrowUpRight, ArrowDownRight, Search, Bell, Sun, Moon } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import { motion, AnimatePresence } from 'framer-motion'
import { AnimatedChart } from './Cards/AnimatedChart'
import { format } from 'date-fns'

// API functions
const fetchUsers = async () => {
  const res = await fetch('/api/all-users')
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

const fetchKYC = async () => {
  const res = await fetch('/api/kyc')
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

const fetchLoans = async () => {
  const res = await fetch('/api/loans')
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

const fetchContributions = async () => {
  const res = await fetch('/api/contributions')
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

// Create a client
const queryClient = new QueryClient()

// DashboardCard Component
function DashboardCard({ title, value, icon, trend }: { title: string; value: string | number; icon: React.ReactNode; trend?: { value: number; label: string } }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="text-2xl font-bold"
          >
            {value}
          </motion.div>
          {trend && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`text-xs ${trend.value > 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}
            >
              {trend.value > 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {Math.abs(trend.value)}% {trend.label}
            </motion.p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// RecentTransactions Component
function RecentTransactions({ transactions }: { transactions: Array<{ id: number; type: string; amount: number; date: string }> }) {
  const [filter, setFilter] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const filteredAndSortedTransactions = transactions
    .filter(t => t.type.toLowerCase().includes(filter.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'date') {
        return sortOrder === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
      } else {
        return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount
      }
    })

  const transactionTypes = ['All', ...new Set(transactions.map(t => t.type))]

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Filter by type..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-sm"
          />
          <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'date' | 'amount')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="amount">Amount</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="All">
          <TabsList>
            {transactionTypes.map((type) => (
              <TabsTrigger key={type} value={type}>{type}</TabsTrigger>
            ))}
          </TabsList>
          <AnimatePresence mode="wait">
            {transactionTypes.map((type) => (
              <TabsContent key={type} value={type}>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <AnimatePresence>
                        {filteredAndSortedTransactions
                          .filter(t => type === 'All' || t.type === type)
                          .map((transaction) => (
                            <motion.tr
                              key={transaction.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -20 }}
                              transition={{ duration: 0.2 }}
                            >
                              <TableCell>{transaction.type}</TableCell>
                              <TableCell>ZMW {transaction.amount.toFixed(2)}</TableCell>
                              <TableCell>{transaction.date? format(new Date(transaction.date), 'MMM dd, yyyy') : 'N/A'}</TableCell>
                            </motion.tr>
                          ))}
                      </AnimatePresence>
                    </TableBody>
                  </Table>
                </motion.div>
              </TabsContent>
            ))}
          </AnimatePresence>
        </Tabs>
      </CardContent>
    </Card>
  )
}

// UserStatusChart Component
function UserStatusChart({ approved, rejected, pending }: { approved: number; rejected: number; pending: number }) {
  const data = [
    { name: 'Approved', value: approved, color: '#10B981' },
    { name: 'Rejected', value: rejected, color: '#EF4444' },
    { name: 'Pending', value: pending, color: '#F59E0B' },
  ];

  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>User Status Distribution</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        <AnimatedChart>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </AnimatedChart>
      </CardContent>
    </Card>
  )
}

// ContributionTrendChart Component
function ContributionTrendChart({ data }: { data: Array<{ month: string; amount: number }> }) {
  const [focusBar, setFocusBar] = useState<string | null>(null);

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Contribution Trends</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        <AnimatedChart>
          <BarChart data={data} onMouseMove={(state) => {
            if (state.isTooltipActive) {
              setFocusBar(state.activeLabel);
            } else {
              setFocusBar(null);
            }
          }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="amount" fill="#8884d8">
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={focusBar === entry.month ? '#82ca9d' : '#8884d8'}
                />
              ))}
            </Bar>
            <Line type="monotone" dataKey="amount" stroke="#ff7300" />
          </BarChart>
        </AnimatedChart>
      </CardContent>
    </Card>
  )
}

// RecentLoanApplications Component
function RecentLoanApplications({ applications }: { applications: Array<{ id: number; user: string; amount: number; status: string; date: string }> }) {
  const [statusFilter, setStatusFilter] = useState<string | null>(null)

  const filteredApplications = statusFilter && statusFilter !== 'all'
    ? applications.filter(app => app.status.toLowerCase() === statusFilter.toLowerCase())
    : applications

  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Recent Loan Applications</CardTitle>
        <Select value={statusFilter || 'all'} onValueChange={(value) => setStatusFilter(value === 'all' ? null : value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="Approved">Approved</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <motion.div className="space-y-4">
          <AnimatePresence>
            {filteredApplications.map((app) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between p-2 bg-muted rounded-lg"
              >
                <div>
                  <p className="font-medium">{app.user}</p>
                  <p className="text-sm text-muted-foreground">ZMW {app.amount.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{app.date? format(new Date(app.date), 'MMM dd, yyyy') : 'N/A'}</p>
                </div>
                <Badge variant={app.status === 'Approved' ? 'success' : app.status === 'Rejected' ? 'destructive' : 'default'}>
                  {app.status}
                </Badge>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </CardContent>
    </Card>
  )
}

// KYCApprovalSection Component
function KYCApprovalSection({ applications }: { applications: Array<{ id: number; user: string; submissionDate: string; documentType: string }> }) {
  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Pending KYC Approvals</CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div className="space-y-4">
          <AnimatePresence>
            {applications.map((app) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-between p-4 bg-muted rounded-lg"
              >
                <div>
                  <p className="font-medium">{app.user}</p>
                  <p className="text-sm text-muted-foreground">Submitted: {app.submissionDate}</p>
                  <p className="text-xs text-muted-foreground">Document: {app.documentType}</p>
                </div>
                <Button size="sm">Review</Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </CardContent>
    </Card>
  )
}

// CreditRatingSummary Component


// DashboardLayout Component
function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const pathname = usePathname()

  return (
    <div className={`flex min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      <div className="flex-1">
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}

// Main AdminDashboard Component
function AdminDashboard() {
  const { data: users, isLoading: isLoadingUsers } = useQuery({ queryKey: ['users'], queryFn: fetchUsers })
  const { data: kyc, isLoading: isLoadingKYC } = useQuery({ queryKey: ['kyc'], queryFn: fetchKYC })
  const { data: loans, isLoading: isLoadingLoans } = useQuery({ queryKey: ['loans'], queryFn: fetchLoans })
  const { data: contributions, isLoading: isLoadingContributions } = useQuery({ queryKey: ['contributions'], queryFn: fetchContributions })

  const isLoading = isLoadingUsers || isLoadingKYC || isLoadingLoans || isLoadingContributions

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 2,
              ease: "easeInOut",
              times: [0, 0.5, 1],
              repeat: Infinity,
            }}
          >
          
          </motion.div>
        </div>
      </DashboardLayout>
    )
  }

  const dashboardData = {
    totalUsers: users?.length || 0,
    pendingKYC: kyc?.filter(k => k.status === 'PENDING').length || 0,
    activeLoanApplications: loans?.filter(l => l.status === 'ACTIVE').length || 0,
    totalContributions: contributions?.reduce((sum, c) => sum + c.amount, 0) || 0,
    recentTransactions: contributions?.slice(0, 5).map(c => ({
      id: c.id,
      type: 'Contribution',
      amount: c.amount,
      date: c.contributionDate
    })) || [],
    userStatuses: {
      approved: users?.filter(u => u.status === 'APPROVED').length || 0,
      rejected: users?.filter(u => u.status === 'REJECTED').length || 0,
      pending: users?.filter(u => u.status === 'PENDING').length || 0
    },
    contributionTrends: contributions?.reduce((acc, c) => {
      const month = new Date(c.contributionDate).toLocaleString('default', { month: 'short' });
      acc[month] = (acc[month] || 0) + c.amount;
      return acc;
    }, {} as Record<string, number>) || {},
    recentLoanApplications: loans?.slice(0, 5).map(l => ({
      id: l.id,
      user: `${l.user.firstName} ${l.user.lastName}`,
      amount: l.amount,
      status: l.status,
      date: l.applicationDate
    })) || [],
    pendingKYCApplications: kyc?.filter(k => k.status === 'PENDING').slice(0, 5).map(k => ({
      id: k.id,
      user: `${k.user.firstName} ${k.user.lastName}`,
      submissionDate: k.createdAt,
      documentType: k.idType
    })) || [],
    creditRatingSummary: users?.reduce((acc, u) => {
      if (u.creditRatings) {
        acc[u.creditRatings.ratingLevel] = (acc[u.creditRatings.ratingLevel] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>) || {}
  };

  const handleExportData = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(dashboardData, null, 2)
    )}`
    const link = document.createElement('a')
    link.href = jsonString
    link.download = 'dashboard_data.json'
    link.click()
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Overview</h1>
          <div className="flex gap-2">
           
            <Button onClick={handleExportData}>
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <DashboardCard
            title="Total Users"
            value={dashboardData.totalUsers}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
          />
          <DashboardCard
            title="Pending KYC"
            value={dashboardData.pendingKYC}
            icon={<FileCheck className="h-4 w-4 text-muted-foreground" />}
          />
          <DashboardCard
            title="Active Loan Applications"
            value={dashboardData.activeLoanApplications}
            icon={<CreditCard className="h-4 w-4 text-muted-foreground" />}
          />
          <DashboardCard
            title="Total Contributions"
            value={`ZMW ${dashboardData.totalContributions.toLocaleString()}`}
            icon={<PiggyBank className="h-4 w-4 text-muted-foreground" />}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <ContributionTrendChart data={Object.entries(dashboardData.contributionTrends).map(([month, amount]) => ({ month, amount }))} />
          <UserStatusChart {...dashboardData.userStatuses} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <RecentTransactions transactions={dashboardData.recentTransactions} />
          <RecentLoanApplications applications={dashboardData.recentLoanApplications} />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <KYCApprovalSection applications={dashboardData.pendingKYCApplications} />
          {/* <CreditRatingSummary {...dashboardData.creditRatingSummary} /> */}
        </div>
      </div>
    </DashboardLayout>
  )
}

// Wrap the AdminDashboard with QueryClientProvider
export default function AdminDashboardWrapper() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminDashboard />
    </QueryClientProvider>
  )
}

