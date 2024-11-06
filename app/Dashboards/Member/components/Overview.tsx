'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TabsContent } from '@/components/ui/tabs'
import { BadgeCheck, CreditCard, DollarSign, Users, Wallet, AlertTriangle, FileText, Percent, ChevronDown, ChevronUp, Bell, Target, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Sector, XAxis, YAxis, BarChart, Bar } from 'recharts'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

// Mock data (same as before, without financial health)
const mockUser = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  status: 'Active',
  role: 'Borrower',
}

const mockLoans = [
  { id: 1, categoryId: 1, name: "Personal Loan", amount: 5000, duration: 12, percentage: 5.5, status: "Active", nextPayment: "2024-03-15" },
  { id: 2, categoryId: 2, name: "Business Loan", amount: 10000, duration: 24, percentage: 6.0, status: "Active", nextPayment: "2024-03-20" },
  { id: 3, categoryId: 3, name: "Home Improvement Loan", amount: 15000, duration: 36, percentage: 4.5, status: "Pending Approval", nextPayment: "2024-04-01" },
]

const mockTransactions = [
  { id: 1, amount: 500, transactionDate: "2024-02-15", referenceNumber: "TRX001", type: "Repayment" },
  { id: 2, amount: 750, transactionDate: "2024-01-20", referenceNumber: "TRX002", type: "Disbursement" },
  { id: 3, amount: 500, transactionDate: "2023-12-15", referenceNumber: "TRX003", type: "Repayment" },
]

const mockCreditRating = {
  ratingLevel: "Good",
  lastUpdated: "2024-01-01",
  score: 720,
}

const mockIssues = [
  { id: 1, issueType: "Payment Delay", description: "Late payment for January", issueDate: "2024-01-25" },
  { id: 2, issueType: "Document Missing", description: "Income proof not submitted", issueDate: "2024-02-10" },
]

const mockGoals = [
  { id: 1, name: "Emergency Fund", target: 10000, current: 5000 },
  { id: 2, name: "Debt Payoff", target: 25000, current: 15000 },
]

const mockNotifications = [
  { id: 1, message: "Your personal loan payment is due in 3 days", type: "reminder" },
  { id: 2, message: "New loan offer available: Home Equity Line of Credit", type: "offer" },
  { id: 3, message: "Your credit score has improved by 15 points", type: "update" },
]

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#ef4444']

export default function EnhancedOverview() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [transactionsExpanded, setTransactionsExpanded] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [compareMode, setCompareMode] = useState(false)
  const [selectedLoansForComparison, setSelectedLoansForComparison] = useState([])

  const onPieEnter = (_, index) => {
    setActiveIndex(index)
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

  const loanDistribution = mockLoans.map(loan => ({
    name: loan.name,
    value: loan.amount
  }))

  const toggleLoanComparison = (loanId) => {
    setSelectedLoansForComparison(prev => 
      prev.includes(loanId) 
        ? prev.filter(id => id !== loanId)
        : [...prev, loanId]
    )
  }

  return (
    <TabsContent value="overview" className="space-y-8">
      <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20 border-4 border-background">
                <AvatarImage src="/placeholder-user.jpg" alt={`${mockUser.firstName} ${mockUser.lastName}`} />
                <AvatarFallback>{mockUser.firstName[0]}{mockUser.lastName[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-3xl font-bold">{mockUser.firstName} {mockUser.lastName}</h2>
                <p className="text-muted-foreground">{mockUser.email}</p>
                <Badge variant={mockUser.status === 'Active' ? 'default' : 'secondary'} className="mt-2">
                  {mockUser.status}
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">Account Type</p>
              <p className="text-2xl font-bold">{mockUser.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Loan Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${mockLoans.reduce((acc, loan) => acc + loan.amount, 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across {mockLoans.length} active loans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
            <BadgeCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCreditRating.score}</div>
            <div className="mt-2">
              <Progress value={(mockCreditRating.score / 850) * 100} className="h-2" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Rating: {mockCreditRating.ratingLevel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockIssues.length}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockLoans[0].nextPayment}</div>
            <p className="text-xs text-muted-foreground">For {mockLoans[0].name}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Loan Distribution</CardTitle>
            <CardDescription>Breakdown of your current loans</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer className="h-[300px]">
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
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest financial activities</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              {mockTransactions.slice(0, transactionsExpanded ? undefined : 5).map((transaction) => (
                <div key={transaction.id} className="mb-4 last:mb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        {transaction.type === 'Repayment' ? (
                          <Wallet className="h-4 w-4 text-primary" />
                        ) : (
                          <CreditCard className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{transaction.type}</p>
                        <p className="text-sm text-muted-foreground">{transaction.transactionDate}</p>
                      </div>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="text-sm font-medium cursor-help">${transaction.amount}</p>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Reference: {transaction.referenceNumber}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Separator className="my-2" />
                </div>
              ))}
            </ScrollArea>
            {mockTransactions.length > 5 && (
              <Button
                variant="ghost"
                className="w-full mt-4"
                onClick={() => setTransactionsExpanded(!transactionsExpanded)}
              >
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
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Active Loans</CardTitle>
            <CardDescription>Overview of your current loans</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Label htmlFor="compare-mode" className="text-sm">Compare Mode</Label>
            <Switch
              id="compare-mode"
              checked={compareMode}
              onCheckedChange={setCompareMode}
            />
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            {mockLoans.map((loan) => (
              <Collapsible
                key={loan.id}
                open={selectedLoan === loan.id}
                onOpenChange={() => setSelectedLoan(selectedLoan === loan.id ? null : loan.id)}
              >
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between p-4 border rounded-lg mb-4 cursor-pointer hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-4">
                      {compareMode && (
                        <input
                          type="checkbox"
                          checked={selectedLoansForComparison.includes(loan.id)}
                          onChange={() => toggleLoanComparison(loan.id)}
                          className="mr-2"
                        />
                      )}
                      <div>
                        <h4 className="font-semibold">{loan.name}</h4>
                        <p className="text-sm text-muted-foreground">${loan.amount.toLocaleString()}</p>
                      </div>
                    </div>
                    <Badge variant={loan.status === 'Active' ? 'default' : 'secondary'}>
                      {loan.status}
                    </Badge>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-4 pb-4 pt-0 space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      <span>Duration: {loan.duration} months</span>
                    </div>
                    <div className="flex items-center">
                      <Percent className="h-4 w-4 mr-2" />
                      <span>Interest Rate: {loan.percentage}%</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Next Payment: {loan.nextPayment}</span>
                    </div>
                  </div>
                  <Progress value={(1 - (loan.amount / 20000)) * 100} className="h-2" />
                  <p className="text-xs text-right text-muted-foreground">Repayment Progress</p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </ScrollArea>
          {compareMode && selectedLoansForComparison.length > 1 && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Loan Comparison</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockLoans.filter(loan => selectedLoansForComparison.includes(loan.id))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip />
                  <Bar dataKey="amount" fill="#3b82f6" name="Loan Amount" />
                  <Bar dataKey="percentage" fill="#22c55e" name="Interest Rate" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Financial Goals</CardTitle>
            <CardDescription>Track your progress towards your goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockGoals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{goal.name}</span>
                    <span className="text-sm font-medium">${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}</span>
                  </div>
                  <Progress value={(goal.current / goal.target) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Issues</CardTitle>
            <CardDescription>Issues that require your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockIssues.map((issue) => (
                <div key={issue.id} className="flex items-start space-x-4 p-4 border rounded-lg bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive mt-1" />
                  <div>
                    <h4 className="font-semibold">{issue.issueType}</h4>
                    <p className="text-sm text-muted-foreground">{issue.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">Reported on: {issue.issueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="fixed bottom-4 right-4 h-14 w-14 rounded-full p-0">
            <Bell className="h-6 w-6" />
            <span className="sr-only">Show notifications</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Notifications</h4>
              <p className="text-sm text-muted-foreground">
                You have {mockNotifications.length} unread messages.
              </p>
            </div>
            <div className="grid gap-2">
              {mockNotifications.map((notification) => (
                <div key={notification.id} className="flex items-start gap-4 rounded-lg border p-3">
                  {notification.type === 'reminder' && <Bell className="mt-1 h-5 w-5" />}
                  {notification.type === 'offer' && <DollarSign className="mt-1 h-5 w-5" />}
                  {notification.type === 'update' && <ArrowUpRight className="mt-1 h-5 w-5" />}
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">{notification.message}</p>
                    <p className="text-sm text-muted-foreground">
                      {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </TabsContent>
  )
}