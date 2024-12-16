'use client'

import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TabsContent } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ArrowRightIcon, CreditCardIcon, DollarSignIcon, TrendingUpIcon, UsersIcon, AlertTriangleIcon, CheckCircleIcon, XCircleIcon, ChevronDownIcon, FilterIcon, BellIcon, SunIcon, MoonIcon, Loader2 } from 'lucide-react'
import { Bar, BarChart, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip, Legend, Cell, ComposedChart, Area } from 'recharts'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'

// Mock data (unchanged)
const loanApplications = [
  { id: 1, name: 'Alice Johnson', amount: 8000, status: 'Pending', date: '2023-05-15', creditRating: 'Good', location: 'New York', type: 'Personal', risk: 'Medium' },
  { id: 2, name: 'Bob Williams', amount: 15000, status: 'Approved', date: '2023-05-14', creditRating: 'Excellent', location: 'Los Angeles', type: 'Business', risk: 'Low' },
  { id: 3, name: 'Carol Davis', amount: 5500, status: 'Rejected', date: '2023-05-13', creditRating: 'Poor', location: 'Chicago', type: 'Education', risk: 'High' },
  { id: 4, name: 'David Miller', amount: 12000, status: 'Pending', date: '2023-05-12', creditRating: 'Fair', location: 'Houston', type: 'Home', risk: 'Medium' },
  { id: 5, name: 'Eva Martinez', amount: 20000, status: 'Approved', date: '2023-05-11', creditRating: 'Good', location: 'Miami', type: 'Business', risk: 'Low' },
]

const loanPerformanceData = [
  { month: 'Jan', onTime: 95, late: 5, totalAmount: 100000 },
  { month: 'Feb', onTime: 93, late: 7, totalAmount: 110000 },
  { month: 'Mar', onTime: 97, late: 3, totalAmount: 120000 },
  { month: 'Apr', onTime: 94, late: 6, totalAmount: 115000 },
  { month: 'May', onTime: 96, late: 4, totalAmount: 125000 },
  { month: 'Jun', onTime: 98, late: 2, totalAmount: 130000 },
]

const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 10:30', location: 'New York', verificationStatus: 'Verified', twoFAEnabled: true },
  { id: 2, name: 'Bob Williams', email: 'bob@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-14 15:45', location: 'Los Angeles', verificationStatus: 'Pending', twoFAEnabled: false },
  { id: 3, name: 'Carol Davis', email: 'carol@example.com', role: 'Manager', status: 'Inactive', lastLogin: '2023-05-10 09:15', location: 'Chicago', verificationStatus: 'Verified', twoFAEnabled: true },
  { id: 4, name: 'David Miller', email: 'david@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-13 14:20', location: 'Houston', verificationStatus: 'Rejected', twoFAEnabled: false },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 11:00', location: 'Miami', verificationStatus: 'Verified', twoFAEnabled: true },
]

const loanTypeData = [
  { name: 'Personal', value: 35 },
  { name: 'Business', value: 40 },
  { name: 'Education', value: 15 },
  { name: 'Home', value: 10 },
]

const geographicalData = [
  { state: 'NY', value: 20 },
  { state: 'CA', value: 30 },
  { state: 'TX', value: 15 },
  { state: 'FL', value: 25 },
  { state: 'IL', value: 10 },
]

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))']

const StatCard = ({ title, value, icon: Icon, trend, description, color }) => (
  <Card className="overflow-hidden">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className={`h-4 w-4 ${color}`} />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-4 flex items-center text-xs text-muted-foreground">
        <TrendingUpIcon className={`h-4 w-4 ${color} mr-1`} />
        {trend}
      </div>
    </CardContent>
    <CardFooter>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardFooter>
    <div className={`absolute bottom-0 left-0 right-0 h-1 ${color.replace('text-', 'bg-')}`} />
  </Card>
)

const CustomPieChartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 1.3
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text 
      x={x} 
      y={y} 
      fill="hsl(var(--foreground))"
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      className="text-xs font-medium"
    >
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function Overview() {
  const [timeRange, setTimeRange] = useState('This Month')
  const [loanTypeFilter, setLoanTypeFilter] = useState('All Types')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [riskThreshold, setRiskThreshold] = useState([50])

  const { data: overviewData, isLoading, error } = useQuery({
    queryKey: ['overview', timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/overview?timeRange=${timeRange}`);
      if (!response.ok) {
        throw new Error('Failed to fetch overview data');
      }
      return response.json();
    }
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const filteredLoanTypeData = loanTypeFilter === 'All Types' 
    ? loanTypeData 
    : loanTypeData.filter(item => item.name === loanTypeFilter)

  return (
    <TabsContent value="overview" className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                {timeRange} <ChevronDownIcon className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setTimeRange('Today')}>Today</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTimeRange('This Week')}>This Week</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTimeRange('This Month')}>This Month</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTimeRange('This Year')}>This Year</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline">
            <FilterIcon className="mr-2 h-4 w-4" /> Filter
          </Button>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon">
                  <BellIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>You have 3 new notifications</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <div className="flex items-center space-x-2">
            <Switch
              checked={isDarkMode}
              onCheckedChange={setIsDarkMode}
              aria-label="Toggle dark mode"
            />
            {isDarkMode ? <MoonIcon className="h-4 w-4" /> : <SunIcon className="h-4 w-4" />}
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array(4).fill(0).map((_, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              title="Total Users"
              value={users.length}
              icon={UsersIcon}
              trend="+2 from last month"
              description="Total number of registered users"
              color="text-blue-500"
            />
            <StatCard
              title="Active Loans"
              value={loanApplications.filter(loan => loan.status === 'Approved').length}
              icon={CreditCardIcon}
              trend="+19% from last month"
              description="Number of currently active loans"
              color="text-green-500"
            />
            <StatCard
              title="Total Revenue"
              value={`$${loanApplications.filter(loan => loan.status === 'Approved').reduce((sum, loan) => sum + loan.amount, 0).toLocaleString()}`}
              icon={DollarSignIcon}
              trend="+20.1% from last month"
              description="Total revenue from approved loans"
              color="text-yellow-500"
            />
            <StatCard
              title="Pending Applications"
              value={loanApplications.filter(loan => loan.status === 'Pending').length}
              icon={ArrowRightIcon}
              trend="+2 since last hour"
              description="Number of loan applications awaiting approval"
              color="text-purple-500"
            />
          </>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-full lg:col-span-4">
          <CardHeader>
            <CardTitle>Loan Performance</CardTitle>
            <CardDescription>Monthly breakdown of on-time vs. late payments and total amount</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={loanPerformanceData}>
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <RechartsTooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="onTime" name="On-Time Payments" fill="hsl(var(--primary))" />
                  <Bar yAxisId="left" dataKey="late" name="Late Payments" fill="hsl(var(--destructive))" />
                  <Line yAxisId="right" type="monotone" dataKey="totalAmount" name="Total Amount" stroke="hsl(var(--secondary))" />
                  <Area yAxisId="right" type="monotone" dataKey="totalAmount" name="Total Amount" fill="hsl(var(--secondary))" fillOpacity={0.2} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card className="col-span-full lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Loan Types Distribution</CardTitle>
              <CardDescription>Breakdown of different loan types</CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  {loanTypeFilter} <ChevronDownIcon className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('All Types')}>All Types</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Personal')}>Personal</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Business')}>Business</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Education')}>Education</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Home')}>Home</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={filteredLoanTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={CustomPieChartLabel}
                  >
                    {filteredLoanTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Loan Applications</CardTitle>
            <CardDescription>Latest loan applications and their status</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-8">
                {loanApplications.map(application => (
                  <div key={application.id} className="flex items-center">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={`/placeholder.svg?height=36&width=36`} alt={`${application.name}'s avatar`} />
                      <AvatarFallback>{application.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1 flex-grow">
                      <p className="text-sm font-medium leading-none">{application.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ${application.amount.toLocaleString()} - {application.type} Loan
                      </p>
                      <Progress 
                        value={application.status === 'Approved' ? 100 : application.status === 'Pending' ? 50 : 0} 
                        className="h-2"
                      />
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge 
                            variant={application.status === 'Approved' ? 'default' : application.status === 'Pending' ? 'secondary' : 'destructive'}
                            className="ml-auto"
                          >
                            {application.status}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Credit Rating: {application.creditRating}</p>
                          <p>Risk Level: {application.risk}</p>
                          <p>Location: {application.location}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>User Verification Status</CardTitle>
            <CardDescription>Overview of user verification statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {['Verified', 'Pending', 'Rejected'].map((status) => {
                const count = users.filter(user => user.verificationStatus === status).length
                const percentage = ((count / users.length) * 100).toFixed(0)
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex items-center">
                      {status === 'Verified' && <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />}
                      {status === 'Pending' && <AlertTriangleIcon className="h-5 w-5 text-yellow-500 mr-2" />}
                      {status === 'Rejected' && <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />}
                      <div className="space-y-0.5 flex-grow">
                        <p className="text-sm font-medium">{status}</p>
                        <p className="text-xs text-muted-foreground">{count} users</p>
                      </div>
                      <div className="ml-auto font-medium">{percentage}%</div>
                    </div>
                    <Progress value={parseInt(percentage)} className="h-2" />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-full lg:col-span-4">
          <CardHeader>
            <CardTitle>Geographical Distribution</CardTitle>
            <CardDescription>Loan distribution by state</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={geographicalData}>
                  <XAxis dataKey="state" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="hsl(var(--primary))">
                    {geographicalData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
            <CardDescription>Adjust risk threshold and view high-risk applications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Risk Threshold</span>
                <span>{riskThreshold}%</span>
              </div>
              <Slider
                defaultValue={[50]}
                max={100}
                step={1}
                onValueChange={setRiskThreshold}
              />
              <div className="space-y-2">
                <h4 className="text-sm font-medium">High-Risk Applications</h4>
                {loanApplications
                  .filter(app => app.risk === 'High')
                  .map(app => (
                    <div key={app.id} className="flex items-center justify-between">
                      <span>{app.name}</span>
                      <Badge variant="destructive">{app.risk}</Badge>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-full lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest loan applications and updates</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <ScrollArea className="h-[300px]">
                <div className="space-y-4">
                  {loanApplications.map(loan => (
                    <div key={loan.id} className="flex items-center">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>{loan.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">{loan.name}</p>
                        <p className="text-sm text-muted-foreground">
                          ${loan.amount.toLocaleString()} - {loan.type}
                        </p>
                      </div>
                      <div className="ml-auto">
                        <Badge variant={
                          loan.status === 'Approved' ? 'success' :
                          loan.status === 'Pending' ? 'warning' : 'destructive'
                        }>
                          {loan.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  )
}