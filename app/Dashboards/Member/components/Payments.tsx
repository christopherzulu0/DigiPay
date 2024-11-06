'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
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
import { CalendarIcon, DollarSignIcon, CreditCardIcon, ArrowUpDown, Download, RefreshCw, PlusCircle } from 'lucide-react'
import { format, subDays, isWithinInterval, parseISO, addMonths } from "date-fns"

// Simulated API call
const fetchPaymentData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, date: "2024-02-15", amount: 500, status: "Paid", loanId: 1, loanName: "Personal Loan" },
        { id: 2, date: "2024-01-15", amount: 500, status: "Paid", loanId: 1, loanName: "Personal Loan" },
        { id: 3, date: "2023-12-15", amount: 500, status: "Paid", loanId: 1, loanName: "Personal Loan" },
        { id: 4, date: "2024-02-20", amount: 750, status: "Paid", loanId: 2, loanName: "Business Loan" },
        { id: 5, date: "2024-01-20", amount: 750, status: "Paid", loanId: 2, loanName: "Business Loan" },
        { id: 6, date: "2023-12-20", amount: 750, status: "Paid", loanId: 2, loanName: "Business Loan" },
      ])
    }, 1000)
  })
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

export default function Payments() {
  const [paymentHistory, setPaymentHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' })
  const [filterLoan, setFilterLoan] = useState('all')
  const [dateRange, setDateRange] = useState({ from: subDays(new Date(), 30), to: new Date() })
  const [searchTerm, setSearchTerm] = useState('')
  const [amountRange, setAmountRange] = useState([0, 1000])
  const [showPaidOnly, setShowPaidOnly] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState(null)
  const [scheduledPayments, setScheduledPayments] = useState([])
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)
  const [newScheduledPayment, setNewScheduledPayment] = useState({
    amount: '',
    loanId: '',
    frequency: 'monthly',
    startDate: new Date(),
    endDate: addMonths(new Date(), 12),
  })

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
      const interval = setInterval(fetchData, 5000) // Refresh every 5 seconds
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
      startDate: new Date(),
      endDate: addMonths(new Date(), 12),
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

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading payment data...</div>
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>
  }

  return (
    <TabsContent value="payments" className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            {/* <DollarSignIcon className="h-4 w-4 text-muted-foreground" /> */}
           
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold"> ZMK {totalPaid.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">across all loans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Payment</CardTitle>
            <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold"> ZMK {averagePayment.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">per payment</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Payment</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentHistory.length > 0 ? paymentHistory[0].date : 'N/A'}</div>
            <p className="text-xs text-muted-foreground">
              {paymentHistory.length > 0 ? ` ZMK ${paymentHistory[0].amount.toFixed(2)}` : 'N/A'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payment Distribution</CardTitle>
            <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={100}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={40}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Trend</CardTitle>
          <CardDescription>Your payment history over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <RechartsTooltip />
              <Legend />
              {pieChartData.map((entry, index) => (
                <Bar key={entry.name} dataKey={entry.name} stackId="a" fill={COLORS[index % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Scheduled Payments</CardTitle>
          <Button onClick={() => setShowScheduleDialog(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Schedule Payment
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Loan</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduledPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell> ZMK {payment.amount.toFixed(2)}</TableCell>
                  <TableCell>{payment.loanId === '1' ? 'Personal Loan' : 'Business Loan'}</TableCell>
                  <TableCell>{payment.frequency}</TableCell>
                  <TableCell>{format(payment.startDate, 'PP')}</TableCell>
                  <TableCell>{format(payment.endDate, 'PP')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Detailed Payment History</CardTitle>
          <div className="flex items-center space-x-2">
            <Button onClick={toggleAutoRefresh} variant="outline">
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshInterval ? 'animate-spin' : ''}`} />
              {refreshInterval ? 'Stop' : 'Start'} Auto-refresh
            </Button>
            <Button onClick={exportToCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
            <div className="flex-1 space-y-4">
              <Input
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Select value={filterLoan} onValueChange={setFilterLoan}>
                <SelectTrigger>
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
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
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
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span> ZMK {amountRange[0]}</span>
                  <span> ZMK {amountRange[1]}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="paid-only"
                checked={showPaidOnly}
                onCheckedChange={setShowPaidOnly}
              />
              <Label htmlFor="paid-only">Show Paid Only</Label>
            </div>
          </div>
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">
                  <Button variant="ghost" onClick={() => requestSort('date')}>
                    Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => requestSort('amount')}>
                    Amount
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => requestSort('loanName')}>
                    Loan
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => requestSort('status')}>
                    Status
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">Reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="font-medium"> ZMK {payment.amount.toFixed(2)}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Original amount:  ZMK {payment.amount.toFixed(2)}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="link">{payment.loanName}</Button>
                      </DialogTrigger>
                      <DialogContent>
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
                            <Input id="amount" value={` ZMK ${payment.amount.toFixed(2)}`} className="col-span-3" readOnly />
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
                  <TableCell>
                    <Badge variant={payment.status === 'Paid' ? 'success' : 'destructive'}>
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {`REF-${payment.id.toString().padStart(6, '0')}`}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {filteredPayments.length} of {paymentHistory.length} payments
          </div>
        </CardFooter>
      </Card>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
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
            <Button onClick={handleSchedulePayment}>Schedule Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TabsContent>
  )
}