'use client'

import React,{useState} from 'react'
import { TabsContent } from '@/components/ui/tabs'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircleIcon, DollarSignIcon, UsersIcon } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Bar, BarChart, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Tooltip } from '@/components/ui/tooltip'
import { DateRange } from 'react-day-picker'
import { subMonths } from 'date-fns'





// New mock data for analytics
const monthlyRevenue = [
  { month: 'Jan', revenue: 65000 },
  { month: 'Feb', revenue: 58000 },
  { month: 'Mar', revenue: 72000 },
  { month: 'Apr', revenue: 68000 },
  { month: 'May', revenue: 85000 },
  { month: 'Jun', revenue: 78000 },
]

const userGrowth = [
  { month: 'Jan', users: 1000 },
  { month: 'Feb', users: 1200 },
  { month: 'Mar', users: 1500 },
  { month: 'Apr', users: 1800 },
  { month: 'May', users: 2200 },
  { month: 'Jun', users: 2500 },
]

const loanDistribution = [
    { name: 'Personal', value: 35 },
    { name: 'Business', value: 40 },
    { name: 'Education', value: 15 },
    { name: 'Home', value: 10 },
  ]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];


export default function Analytics() {
     // New state for analytics
     const [analyticsDateRange, setAnalyticsDateRange] = useState<DateRange | undefined>({ from: subMonths(new Date(), 6), to: new Date() })
     const [selectedMetric, setSelectedMetric] = useState('revenue')


  return (
    <TabsContent value="analytics" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold">Analytics</h2>
                  <DateRangePicker date={analyticsDateRange} setDate={setAnalyticsDateRange} />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                      <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">ZMK 328,500</div>
                      <p className="text-xs text-muted-foreground">
                        +20.1% from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">2,500</div>
                      <p className="text-xs text-muted-foreground">
                        +15% from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Loan Approval Rate</CardTitle>
                      <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">78%</div>
                      <p className="text-xs text-muted-foreground">
                        +5% from last month
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select metric" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="revenue">Revenue</SelectItem>
                          <SelectItem value="users">User Growth</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      {selectedMetric === 'revenue' ? (
                        <BarChart data={monthlyRevenue}>
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="revenue" fill="#8884d8" />
                        </BarChart>
                      ) : (
                        <LineChart data={userGrowth}>
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="users" stroke="#82ca9d" />
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Loan Distribution</CardTitle>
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
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {loanDistribution.map((entry, index) => (
                            <Cell  key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>
  )
}
