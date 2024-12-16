'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DateRangePicker } from '@/components/ui/date-range-picker'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip } from '@/components/ui/tooltip'
import { subDays } from 'date-fns'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, CheckIcon, EyeIcon, MoreHorizontalIcon, UserCheckIcon, XIcon, FileText, AlertCircle } from 'lucide-react'
import React,{useState, useEffect} from 'react'
import { DateRange } from 'react-day-picker'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { Loader2, User, Briefcase, CreditCard,Mail, Hash , DollarSign} from 'lucide-react'
import { Alert,  AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from "@/hooks/use-toast"
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'

// Add interface for KYC data
interface KycData {
  id: number
  user: {
    firstName: string
    lastName: string
    email: string
    memberId: string
  }
  status: string
  idType: string
  idNumber: string
  idImage: string
  employmentStatus: string
  annualIncome: number
  createdAt: string
  payslips: string[]
  bankStatements: string[]
}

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


interface KycVerification {
  id: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  user: {
    firstName: string
    lastName: string
    email: string
    memberId: string
  }
  idType: string
  idNumber: string
  employmentStatus: string
  annualIncome: number
  idImage: string
  payslips: string[]
  bankStatements: string[]
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function Kyc() {
  const [kycSearchTerm, setKycSearchTerm] = useState('')
  const [kycFilterStatus, setKycFilterStatus] = useState('all')
  const [kycDateRange, setKycDateRange] = useState<DateRange | undefined>({ 
    from: subDays(new Date(), 30), 
    to: new Date() 
  })
  const [selectedKyc, setSelectedKyc] = useState<KycVerification | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [kycVerifications, setKycVerifications] = useState<KycData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("personal")
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const renderInfoItem = (icon: React.ReactNode, label: string, value: string) => (
    <div className="flex items-center space-x-3">
      <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  )

  const renderDocumentLinks = (documents: string[], type: string) => (
    <div className="space-y-2">
      {documents.map((url, index) => (
        <a
          key={index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
        >
          <FileText className="h-5 w-5 mr-2 text-blue-500" />
          <span className="text-sm font-medium">{type} {index + 1}</span>
        </a>
      ))}
    </div>
  )

  // Add fetch function
  useEffect(() => {
    const fetchKycs = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/kyc')
        if (!response.ok) {
          throw new Error('Failed to fetch KYCs')
        }
        const data = await response.json()
        setKycVerifications(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch KYCs')
        console.error('Error fetching KYCs:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchKycs()
  }, [])

  // Add loading state
  if (isLoading) {
    return <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  }

  // Add error state
  if (error) {
    return <div className="p-8">
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    </div>
  }

  const filteredKycVerifications = kycVerifications.filter(verification => 
    verification.user.firstName.toLowerCase().includes(kycSearchTerm.toLowerCase()) &&
    (kycFilterStatus === 'all' || verification.status.toLowerCase() === kycFilterStatus.toLowerCase()) &&
    (!kycDateRange?.from || new Date(verification.createdAt) >= kycDateRange.from) &&
    (!kycDateRange?.to || new Date(verification.createdAt) <= kycDateRange.to)
  );

  const handleViewDetails = (kyc: KycData) => {
    setSelectedKyc(kyc as KycVerification);
    setIsDetailsOpen(true);
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      setActionLoading(status)
      const response = await fetch('/api/kyc', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update KYC status');
      }

      setKycVerifications(prevKycs => 
        prevKycs.map(kyc => 
          kyc.id === id ? { ...kyc, status } : kyc
        )
      );

      toast({
        title: "Success",
        description: `KYC ${status.toLowerCase()} successfully`,
      });

      setIsDetailsOpen(false);

    } catch (error) {
      console.error('Error updating KYC:', error);
      toast({
        title: "Error",
        description: "Failed to update KYC status",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null)
    }
  };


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
                    <TableHead>ID Type</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredKycVerifications.map((verification) => (
                    <TableRow key={verification.id}>
                      <TableCell>
                        {verification.user.firstName} {verification.user.lastName}
                      </TableCell>
                      <TableCell>{verification.user.email}</TableCell>
                      <TableCell>
                        <Badge variant={
                          verification.status === 'APPROVED' ? 'success' : 
                          verification.status === 'PENDING' ? 'warning' : 
                          'destructive'
                        }>
                          {verification.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{verification.idType}</TableCell>
                      <TableCell>
                        {new Date(verification.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontalIcon className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetails(verification)}>
                              <EyeIcon className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(verification.id, 'APPROVED')}>
                              <CheckIcon className="mr-2 h-4 w-4" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(verification.id, 'REJECTED')}>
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

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold">KYC Details</DialogTitle>
              {selectedKyc && (
                <Badge variant={selectedKyc.status === 'APPROVED' ? "success" : selectedKyc.status === 'REJECTED' ? "destructive" : "default"} className="text-sm px-3 py-1">
                  {selectedKyc.status}
                </Badge>
              )}
              {selectedKyc && selectedKyc.status === 'PENDING' && (
                <div className="flex space-x-2">
                  <Button 
                    variant="destructive" 
                    onClick={() => handleUpdateStatus(selectedKyc.id, 'REJECTED')}
                    disabled={!!actionLoading}
                    size="sm"
                  >
                    {actionLoading === 'REJECTED' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Rejecting...
                      </>
                    ) : (
                      <>
                        <XIcon className="mr-2 h-4 w-4" />
                        Reject
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="default"
                    onClick={() => handleUpdateStatus(selectedKyc.id, 'APPROVED')}
                    disabled={!!actionLoading}
                    size="sm"
                  >
                    {actionLoading === 'APPROVED' ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Approving...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="mr-2 h-4 w-4" />
                        Approve
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
            {selectedKyc && (
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={`https://api.dicebear.com/6.x/initials/svg?seed=${selectedKyc.user.firstName} ${selectedKyc.user.lastName}`} />
                  <AvatarFallback>{selectedKyc.user.firstName[0]}{selectedKyc.user.lastName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-semibold">{selectedKyc.user.firstName} {selectedKyc.user.lastName}</h2>
                  <p className="text-sm text-gray-500">Member ID: {selectedKyc.user.memberId}</p>
                </div>
              </div>
            )}
          </DialogHeader>
          <Separator className="my-4" />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-grow">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="personal" className="text-sm"><User className="w-4 h-4 mr-2" /> Personal</TabsTrigger>
              <TabsTrigger value="employment" className="text-sm"><Briefcase className="w-4 h-4 mr-2" /> Employment</TabsTrigger>
              <TabsTrigger value="documents" className="text-sm"><CreditCard className="w-4 h-4 mr-2" /> Documents</TabsTrigger>
            </TabsList>
            <ScrollArea className="flex-grow pr-4">
              {selectedKyc && (
                <>
                  <TabsContent value="personal" className="mt-4 space-y-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-6">
                          {renderInfoItem(<Mail className="w-5 h-5 text-blue-500" />, "Email", selectedKyc.user.email)}
                          {renderInfoItem(<Hash className="w-5 h-5 text-green-500" />, "Member ID", selectedKyc.user.memberId)}
                          {renderInfoItem(<CreditCard className="w-5 h-5 text-purple-500" />, "ID Type", selectedKyc.idType)}
                          {renderInfoItem(<Hash className="w-5 h-5 text-orange-500" />, "ID Number", selectedKyc.idNumber)}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="employment" className="mt-4 space-y-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-6">
                          {renderInfoItem(<Briefcase className="w-5 h-5 text-indigo-500" />, "Employment Status", selectedKyc.employmentStatus)}
                          {renderInfoItem(<DollarSign className="w-5 h-5 text-emerald-500" />, "Annual Income", `ZMK ${selectedKyc.annualIncome.toLocaleString()}`)}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="documents" className="mt-4 space-y-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid gap-6">
                          <div>
                            <h3 className="font-semibold mb-3">ID Document</h3>
                            <div className="space-y-2">
                              {selectedKyc.idImage && (
                                <a
                                  href={selectedKyc.idImage}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                                >
                                  <FileText className="h-5 w-5 mr-2 text-blue-500" />
                                  <span className="text-sm font-medium">ID Document</span>
                                </a>
                              )}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-semibold mb-3">Payslips</h3>
                            <div className="space-y-2">
                              {selectedKyc.payslips.map((url, index) => (
                                <a
                                  key={index}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                                >
                                  <FileText className="h-5 w-5 mr-2 text-blue-500" />
                                  <span className="text-sm font-medium">Payslip {index + 1}</span>
                                </a>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h3 className="font-semibold mb-3">Bank Statements</h3>
                            <div className="space-y-2">
                              {selectedKyc.bankStatements.map((url, index) => (
                                <a
                                  key={index}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center p-2 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
                                >
                                  <FileText className="h-5 w-5 mr-2 text-blue-500" />
                                  <span className="text-sm font-medium">Bank Statement {index + 1}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </>
              )}
            </ScrollArea>
          </Tabs>
          <Separator className="my-4" />
          <DialogFooter className="flex justify-between items-center sticky bottom-0 bg-white dark:bg-gray-950 py-4">
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            {selectedKyc && selectedKyc.status === 'PENDING' && (
              <div className="flex space-x-2">
                <Button 
                  variant="destructive" 
                  onClick={() => handleUpdateStatus(selectedKyc.id, 'REJECTED')}
                  disabled={!!actionLoading}
                >
                  {actionLoading === 'REJECTED' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <XIcon className="mr-2 h-4 w-4" />
                      Reject
                    </>
                  )}
                </Button>
                <Button 
                  variant="default"
                  onClick={() => handleUpdateStatus(selectedKyc.id, 'APPROVED')}
                  disabled={!!actionLoading}
                >
                  {actionLoading === 'APPROVED' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="mr-2 h-4 w-4" />
                      Approve
                    </>
                  )}
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
