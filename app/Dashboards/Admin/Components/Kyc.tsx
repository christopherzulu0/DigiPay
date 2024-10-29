'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Tooltip } from '@/components/ui/tooltip'
import { subDays } from 'date-fns'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, CheckIcon, EyeIcon, MoreHorizontalIcon, UserCheckIcon, XIcon } from 'lucide-react'
import React,{useState} from 'react'
import { DateRange } from 'react-day-picker'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts'


const kycVerifications = [
  { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Pending', riskScore: 35, submittedDate: '2023-05-20', documentType: 'Passport' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Approved', riskScore: 20, submittedDate: '2023-05-19', documentType: 'Driver\'s License' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'Rejected', riskScore: 75, submittedDate: '2023-05-18', documentType: 'National ID' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', status: 'Pending', riskScore: 45, submittedDate: '2023-05-17', documentType: 'Passport' },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', status: 'Approved', riskScore: 15, submittedDate: '2023-05-16', documentType: 'Driver\'s License' },
];

const kycStatusData = [
  { name: 'Approved', value: 150 },
  { name: 'Pending', value: 50 },
  { name: 'Rejected', value: 20 },
];

const riskDistribution = [
  { name: 'Low Risk', value: 60 },
  { name: 'Medium Risk', value: 30 },
  { name: 'High Risk', value: 10 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function Kyc() {
    //Kyc
    const [kycSearchTerm, setKycSearchTerm] = useState('')
    const [kycFilterStatus, setKycFilterStatus] = useState('all')
    const [kycDateRange, setKycDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
    const [selectedKycVerification, setSelectedKycVerification] = useState(null)
    const [isKycDetailsOpen, setIsKycDetailsOpen] = useState(false)



    const filteredKycVerifications = kycVerifications.filter(verification => 
      verification.name.toLowerCase().includes(kycSearchTerm.toLowerCase()) &&
      (kycFilterStatus === 'all' || verification.status.toLowerCase() === kycFilterStatus.toLowerCase()) &&
      (!kycDateRange?.from || new Date(verification.submittedDate) >= kycDateRange.from) &&
      (!kycDateRange?.to || new Date(verification.submittedDate) <= kycDateRange.to)
    );

  return (
    <>
        
        <TabsContent value="kyc" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold">Know Your Customer (KYC)</h2>
                  <DateRangePicker date={kycDateRange} setDate={setKycDateRange} />
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Verifications</CardTitle>
                      <UserCheckIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{kycVerifications.length}</div>
                      <p className="text-xs text-muted-foreground">
                        +5% from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
                      <AlertCircleIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{kycVerifications.filter(v => v.status === 'Pending').length}</div>
                      <p className="text-xs text-muted-foreground">
                        -2% from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Average Risk Score</CardTitle>
                      <AlertTriangleIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {Math.round(kycVerifications.reduce((acc, v) => acc + v.riskScore, 0) / kycVerifications.length)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        +3 points from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
                      <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {Math.round((kycVerifications.filter(v => v.status === 'Approved').length / kycVerifications.length) * 100)}%
                      </div>
                      <p className="text-xs text-muted-foreground">
                        +2% from last month
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>KYC Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={kycStatusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {kycStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Risk Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={riskDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {riskDistribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
                <Card>
                  <CardHeader>
                    <CardTitle>KYC Verifications</CardTitle>
                    <CardDescription>Manage and review KYC verifications</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1">
                          <Input
                            placeholder="Search verifications..."
                            value={kycSearchTerm}
                            onChange={(e) => setKycSearchTerm(e.target.value)}
                            className="max-w-sm"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Select value={kycFilterStatus} onValueChange={setKycFilterStatus}>
                            <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Status</SelectItem>
                              <SelectItem  value="pending">Pending</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Risk Score</TableHead>
                            <TableHead>Submitted Date</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredKycVerifications.map((verification) => (
                            <TableRow key={verification.id}>
                              <TableCell>{verification.name}</TableCell>
                              <TableCell>{verification.email}</TableCell>
                              <TableCell>
                                <Badge variant={verification.status === 'Approved' ? 'success' : verification.status === 'Pending' ? 'warning' : 'destructive'}>
                                  {verification.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant={verification.riskScore < 30 ? 'success' : verification.riskScore < 60 ? 'warning' : 'destructive'}>
                                  {verification.riskScore}
                                </Badge>
                              </TableCell>
                              <TableCell>{verification.submittedDate}</TableCell>
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                      <MoreHorizontalIcon className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => {
                                      setSelectedKycVerification(verification)
                                      setIsKycDetailsOpen(true)
                                    }}>
                                      <EyeIcon className="mr-2 h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <CheckIcon className="mr-2 h-4 w-4" />
                                      Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <XIcon className="mr-2 h-4 w-4" />
                                      Reject
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
    </>
  )
}
