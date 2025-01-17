'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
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
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts'
import { CalendarIcon, DollarSignIcon, CreditCardIcon, ArrowUpDown, Download, RefreshCw, PlusCircle, TrendingUp, Wallet, CalendarIcon as CalendarIconSolid } from 'lucide-react'
import { format, subDays, isWithinInterval, parseISO, addMonths } from "date-fns"
import dynamic from 'next/dynamic'
import BottomNavigation from '../../components/BottomNavigation'
import ContributionSummary from '../../components/ContributionSummary'

const ClientOnly = dynamic(() => Promise.resolve(({ children }) => <>{children}</>), { ssr: false })

const currentDate = new Date();
const currentYear = currentDate.getFullYear();
const previousYear = currentYear - 1;

const initialStartDate = new Date(previousYear, 0, 1); // January 1st of previous year
const stableDate = new Date(currentYear, 11, 31); // December 31st of current year

export default function Payments() {
  const [paymentHistory, setPaymentHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' })
  const [filterLoan, setFilterLoan] = useState('all')
  const [dateRange, setDateRange] = useState({ from: initialStartDate, to: stableDate })
  const [searchTerm, setSearchTerm] = useState('')
  const [amountRange, setAmountRange] = useState([0, 10000000])
  const [showPaidOnly, setShowPaidOnly] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(null)
  const [scheduledPayments, setScheduledPayments] = useState([])
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [newScheduledPayment, setNewScheduledPayment] = useState({
    amount: '',
    loanId: '',
    frequency: 'monthly',
    startDate: stableDate,
    endDate: addMonths(stableDate, 12),
  })

  const fetchPaymentData = async () => {
    const response = await fetch('/api/payments')
    if (!response.ok) {
      throw new Error('Failed to fetch payment data')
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
      setError('Failed to fetch payment data. Please try again.')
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
      amount: parseFloat(newScheduledPayment.amount),
    }
    setScheduledPayments([...scheduledPayments, newPayment])
    setShowScheduleDialog(false)
    setNewScheduledPayment({
      amount: '',
      loanId: '',
      frequency: 'monthly',
      startDate: stableDate,
      endDate: addMonths(stableDate, 12),
    })
  }

  const totalPaid = useMemo(() => paymentHistory.reduce((sum, payment) => sum + payment.amount, 0), [paymentHistory])
  const averagePayment = useMemo(() => paymentHistory.length ? totalPaid / paymentHistory.length : 0, [totalPaid, paymentHistory])

  const pieChartData = useMemo(() => {
    return paymentHistory.reduce((acc, payment) => {
      const existingLoan = acc.find(item => item.name === payment.loanName)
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
      const existingDate = acc.find(item => item.date === payment.date)
      if (existingDate) {
        existingDate[payment.loanName] = (existingDate[payment.loanName] || 0) + payment.amount
      } else {
        acc.push({ date: payment.date, [payment.loanName]: payment.amount })
      }
      return acc
    }, [])
  }, [paymentHistory])

  const sortedPayments = useMemo(() => {
    let sortableItems = [...paymentHistory]
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1
        }
        return 0
      })
    }
    return sortableItems
  }, [paymentHistory, sortConfig])

  const filteredPayments = useMemo(() => {
    return sortedPayments.filter(payment => {
      const paymentDate = parseISO(payment.date)
      const matchesLoan = filterLoan === 'all' || payment.loanId.toString() === filterLoan
      const matchesDateRange = isWithinInterval(paymentDate, { start: dateRange.from, end: dateRange.to })
      const matchesSearch = payment.loanName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            payment.status.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesAmountRange = payment.amount >= amountRange[0] && payment.amount <= amountRange[1]
      const matchesPaidStatus = !showPaidOnly || payment.status === 'Paid'
      return matchesLoan && matchesDateRange && matchesSearch && matchesAmountRange && matchesPaidStatus
    })
  }, [sortedPayments, filterLoan, dateRange, searchTerm, amountRange, showPaidOnly])

  const requestSort = (key) => {
    let direction = 'ascending'
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending'
    }
    setSortConfig({ key, direction })
  }

  const exportToCSV = () => {
    const headers = ['Date', 'Amount', 'Loan', 'Status', 'Reference']
    const csvContent = [
      headers.join(','),
      ...filteredPayments.map(payment => 
        [
          payment.date,
          payment.amount,
          payment.loanName,
          payment.status,
          `REF-${payment.id.toString().padStart(6, '0')}`
        ].join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', 'payment_history.csv')
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading payment data...</div>
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>
  }

  return (
    <ClientOnly>
     
    <div className='flex h-screen   bg-gradient-to-br  dark:bg-opacity-50' style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="%239C92AC" fill-opacity="0.05" fill-rule="evenodd"%3E%3Ccircle cx="3" cy="3" r="3"/%3E%3Ccircle cx="13" cy="13" r="3"/%3E%3C/g%3E%3C/svg%3E")' }}>
     
      <main className="flex-1 p-4 md:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-8 mb-20">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4 md:mb-0">Payments</h1>
            <div className="flex space-x-4">
              {/* <Button onClick={toggleAutoRefresh} variant="outline" className="bg-white dark:bg-gray-800">
                <RefreshCw className={`mr-2 h-4 w-4 ${refreshInterval ? 'animate-spin' : ''}`} />
                {refreshInterval ? 'Stop' : 'Start'} Auto-refresh
              </Button> */}
              <Button onClick={exportToCSV} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
     
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                <DollarSignIcon className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">ZMK {totalPaid.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">across all loans</p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Payment</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">ZMK {averagePayment.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">per payment</p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Last Payment</CardTitle>
                <CalendarIconSolid className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{paymentHistory.length > 0 ? format(new Date(paymentHistory[0].date), 'MMM dd, yyyy') : 'N/A'}</div>
                <p className="text-xs text-muted-foreground">
                  {paymentHistory.length > 0 ? `ZMK ${paymentHistory[0].amount.toFixed(2)}` : 'N/A'}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payment Distribution</CardTitle>
                <Wallet className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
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
                      <Tooltip content={({ payload }) => {
                        if (payload && payload.length) {
                          return (
                            <div className="bg-white dark:bg-gray-800 p-2 rounded shadow">
                              <p className="text-sm">{`${payload[0].name}: ZMK ${payload[0].value.toFixed(2)}`}</p>
                            </div>
                          );
                        }
                        return null;
                      }} />
                      </TooltipProvider>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-1">
                  {pieChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span>{entry.name}</span>
                      </div>
                      <span className="font-medium">ZMK {entry.value.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className=" shadow-lg ">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Payment Trend</CardTitle>
              <CardDescription>Your payment history over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300} minWidth={300}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <TooltipProvider>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: 'none',
                      borderRadius: '0.375rem',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                    }}
                    itemStyle={{ color: '#E5E7EB' }}
                    formatter={(value) => [`ZMK ${value.toFixed(2)}`, 'Amount']}
                  />
                  </TooltipProvider>
                  <Legend
                    formatter={(value) => <span style={{ color: '#6B7280' }}>{value}</span>}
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
            </CardContent>
          </Card>

            
          <Card className="bg-white dark:bg-gray-800 shadow-lg   ">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold">Detailed Payment History</CardTitle>
              <Button
              disabled
                onClick={() => setShowScheduleDialog(true)}
                className="bg-green-600 hover:bg-green-700 text-white transition-colors duration-200 flex items-center space-x-2"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Schedule Payment</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0 mb-6">
                <div className="flex-1 space-y-4">
                  <Input
                    placeholder="Search payments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-gray-100 dark:bg-gray-700"
                  />
                  <Select value={filterLoan} onValueChange={setFilterLoan}>
                    <SelectTrigger className="bg-gray-100 dark:bg-gray-700">
                      <SelectValue placeholder="Filter by loan" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Loans</SelectItem>
                      <SelectItem value="1">Personal Loan</SelectItem>
                      <SelectItem value="2">Business Loan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-4">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal bg-gray-100 dark:bg-gray-700">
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
                  <div className="space-y-2">
                    <Label>Amount Range</Label>
                    <Slider
                      min={0}
                      max={1000}
                      step={10}
                      value={amountRange}
                      onValueChange={setAmountRange}
                      className="bg-gray-100 dark:bg-gray-700"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>ZMK {amountRange[0]}</span>
                      <span>ZMK {amountRange[1]}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 md:flex-col md:space-y-2 md:space-x-0">
                  <Switch
                    id="paid-only"
                    checked={showPaidOnly}
                    onCheckedChange={setShowPaidOnly}
                  />
                  <Label htmlFor="paid-only">Show Paid Only</Label>
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table className="w-full border-collapse">
                  <TableHeader>
                    <TableRow className="border-b border-gray-200 dark:border-gray-700">
                      <TableHead className="w-[100px] py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                        <Button variant="ghost" onClick={() => requestSort('date')} className="hover:text-gray-700 dark:hover:text-gray-200">
                          Date
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                        <Button variant="ghost" onClick={() => requestSort('amount')} className="hover:text-gray-700 dark:hover:text-gray-200">
                          Amount
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                        <Button variant="ghost" onClick={() => requestSort('loanName')} className="hover:text-gray-700 dark:hover:text-gray-200">
                          Loan
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
                        <Button variant="ghost" onClick={() => requestSort('status')} className="hover:text-gray-700 dark:hover:text-gray-200">
                          Status
                          <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                      </TableHead>
                      <TableHead className="py-3 px-4 text-right text-sm font-medium text-gray-500 dark:text-gray-400">Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment) => (
                      <TableRow key={payment.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <TableCell className="py-3 px-4">{new Date(payment.date).toLocaleDateString()}</TableCell>
                        <TableCell className="py-3 px-4">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="font-medium">ZMK {payment.amount.toFixed(2)}</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Original amount: ZMK {payment.amount.toFixed(2)}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="link">{payment.loanName}</Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white dark:bg-gray-800">
                              <DialogHeader>
                                <DialogTitle>Payment Details</DialogTitle>
                                <DialogDescription>
                                  Detailed information about this payment.
                                </DialogDescription>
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
                                  <Input id="amount" value={`ZMK ${payment.amount.toFixed(2)}`} className="col-span-3" readOnly />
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
                                  <Input id="reference" value={`REF-${payment.id.toString().padStart(6, '0')}`} className="col-span-3" readOnly />
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <Badge variant={payment.status === 'Paid' ? 'success' : 'destructive'}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 px-4 text-right font-mono text-sm">
                          {`REF-${payment.id.toString().padStart(6, '0')}`}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row items-center justify-between">
              <div className="text-sm text-muted-foreground mb-2 sm:mb-0">
                Showing {filteredPayments.length} of {paymentHistory.length} payments
              </div>
            </CardFooter>
          </Card>
        </div>
       
      </main>
    </div>
    <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
      <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-800">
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
                  {format(newScheduledPayment.startDate, 'PPP')}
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
                  {format(newScheduledPayment.endDate, 'PPP')}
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
          <Button onClick={handleSchedulePayment} className="bg-green-600 hover:bg-green-700 text-white">Schedule Payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </ClientOnly>
  )
}

