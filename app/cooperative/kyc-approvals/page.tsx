'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DatePickerWithRange } from '@/components/ui/date-range-picker'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { subDays } from 'date-fns'
import { AlertCircleIcon, AlertTriangleIcon, CheckCircleIcon, CheckIcon, EyeIcon, MoreHorizontalIcon, UserCheckIcon, XIcon, FileText, AlertCircle } from 'lucide-react'
import React,{useState, useEffect, Suspense} from 'react'
import { DateRange } from 'react-day-picker'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { Loader2, User, Briefcase, CreditCard, Mail, Hash, DollarSign } from 'lucide-react'
import { Alert,  AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

// Define colors for the pie chart
const COLORS = {
  // KYC Status Colors
  APPROVED: '#22C55E',  // Bright Green
  PENDING: '#F59E0B',   // Amber
  REJECTED: '#EF4444',  // Red

  // Risk Level Colors
  'Low Risk': '#22C55E',     // Same as APPROVED
  'Medium Risk': '#F59E0B',  // Same as PENDING
  'High Risk': '#EF4444'     // Same as REJECTED
}

// Add interface for KYC data
interface KycData {
  id: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  idType: string
  idNumber: string
  idImage: string | null
  employmentStatus: string
  annualIncome: number
  payslips: string[]
  bankStatements: string[]
  user: {
    firstName: string
    lastName: string
    email: string
    memberId: string
  }
}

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

interface KycStatusCounts {
  APPROVED: number
  PENDING: number
  REJECTED: number
}

interface ChartData {
  name: string
  value: number
}

export default function Kyc() {
  const { toast } = useToast()
  const [kycSearchTerm, setKycSearchTerm] = useState('')
  const [kycFilterStatus, setKycFilterStatus] = useState('all')
  const [kycDateRange, setKycDateRange] = useState<DateRange | undefined>({ 
    from: subDays(new Date(), 30), 
    to: new Date() 
  })
  const [selectedKyc, setSelectedKyc] = useState<KycData | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("personal")
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [kycStatusData, setKycStatusData] = useState<ChartData[]>([])

  // Fetch KYC verifications using React Query
  const { data: kycData, isLoading, error } = useQuery({
    queryKey: ['kyc'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/kyc')
      if (!response.ok) throw new Error('Failed to fetch KYC verifications')
      return response.json()
    },
    onSuccess: (data) => {
      // Calculate KYC status distribution
      const statusCounts: KycStatusCounts = {
        APPROVED: 0,
        PENDING: 0,
        REJECTED: 0
      }

      data.forEach((kyc: KycData) => {
        const normalizedStatus = kyc.status.toUpperCase() as keyof KycStatusCounts
        if (normalizedStatus in statusCounts) {
          statusCounts[normalizedStatus]++
        }
      })

      // Transform for chart data
      const chartData: ChartData[] = [
        { name: 'PENDING', value: statusCounts.PENDING },
        { name: 'APPROVED', value: statusCounts.APPROVED },
        { name: 'REJECTED', value: statusCounts.REJECTED }
      ]

      setKycStatusData(chartData)
    }
  })

  const filteredKycVerifications = React.useMemo(() => {
    if (!kycData) return []
    
    return kycData.filter((verification: KycData) => {
      const nameMatch = `${verification.user.firstName} ${verification.user.lastName}`
        .toLowerCase()
        .includes(kycSearchTerm.toLowerCase())
      const statusMatch = kycFilterStatus === 'all' || 
        verification.status.toLowerCase() === kycFilterStatus.toLowerCase()
      const dateMatch = (!kycDateRange?.from || new Date(verification.createdAt) >= kycDateRange.from) &&
        (!kycDateRange?.to || new Date(verification.createdAt) <= kycDateRange.to)

      return nameMatch && statusMatch && dateMatch
    })
  }, [kycData, kycSearchTerm, kycFilterStatus, kycDateRange])

  // Update KYC status
  const handleUpdateStatus = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try {
      setActionLoading(status)
      const response = await fetch('/api/cooperative/kyc', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id, status })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update status')
      }

      toast({
        title: "Success",
        description: `KYC ${status.toLowerCase()} successfully`,
      })

      setIsDetailsOpen(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to update status',
      })
    } finally {
      setActionLoading(null)
    }
  }

  // Loading state
  if (isLoading) {
    return <div className="flex items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  }

  // Error state
  if (error) {
    return <div className="p-8">
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : 'Failed to fetch KYC data'}
        </AlertDescription>
      </Alert>
    </div>
  }

  const renderInfoItem = (icon: React.ReactNode, label: string, value: string | undefined) => (
    <div className="flex items-center space-x-3">
      <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-sm font-semibold">{value || 'N/A'}</p>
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

  const handleViewDetails = (kyc: KycData) => {
    setSelectedKyc(kyc);
    setIsDetailsOpen(true);
  };

  // Update the filter functions with proper types
  const pendingVerifications = kycData?.filter((v: KycData) => v.status === 'PENDING') || []
  const approvedVerifications = kycData?.filter((v: KycData) => v.status === 'APPROVED') || []

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold">Know Your Customer (KYC)</h2>
          <div className="w-full sm:w-auto">
            <DatePickerWithRange date={kycDateRange} setDate={setKycDateRange} />
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Verifications</CardTitle>
              <UserCheckIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kycData?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {isLoading ? 'Loading...' : `${pendingVerifications.length} pending verifications`}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
              <AlertCircleIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {pendingVerifications.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {isLoading ? 'Loading...' : `${Math.round((pendingVerifications.length / (kycData?.length || 1)) * 100)}% of total`}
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
                {kycData?.length > 0 ? '75' : '0'}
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
                {isLoading ? '...' : kycData?.length > 0 
                  ? `${Math.round((approvedVerifications.length / kycData.length) * 100)}%`
                  : '0%'
                }
              </div>
              <p className="text-xs text-muted-foreground">
                {isLoading ? 'Loading...' : `${approvedVerifications.length} approved verifications`}
              </p>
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
                <div className="w-full sm:w-auto">
                  <Input
                    placeholder="Search verifications..."
                    value={kycSearchTerm}
                    onChange={(e) => setKycSearchTerm(e.target.value)}
                    className="w-full sm:max-w-sm"
                  />
                </div>
                <Select value={kycFilterStatus} onValueChange={setKycFilterStatus}>
                  <SelectTrigger className="w-full sm:w-[120px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">Name</TableHead>
                      <TableHead className="min-w-[200px]">Email</TableHead>
                      <TableHead className="w-[100px]">Status</TableHead>
                      <TableHead className="min-w-[120px]">ID Type</TableHead>
                      <TableHead className="min-w-[120px]">Submitted Date</TableHead>
                      <TableHead className="w-[80px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                   <Suspense fallback={<SkeletonLoader/>}>
                    {filteredKycVerifications.map((verification: KycData) => (
                      <TableRow key={verification.id}>
                        <TableCell>
                          {verification.user.firstName} {verification.user.lastName}
                        </TableCell>
                        <TableCell>{verification.user.email}</TableCell>
                        <TableCell>
                          <Badge variant={
                            verification.status === 'APPROVED' ? 'success' : 
                            verification.status === 'PENDING' ? 'default' : 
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
                   </Suspense>
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-4">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold">KYC Details</DialogTitle>
            </div>
            {selectedKyc && (
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={`https://api.dicebear.com/6.x/initials/svg?seed=${selectedKyc.user?.firstName || ''} ${selectedKyc.user?.lastName || ''}`} />
                  <AvatarFallback>{selectedKyc.user?.firstName?.[0] || ''}{selectedKyc.user?.lastName?.[0] || ''}</AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-semibold">{selectedKyc.user?.firstName || ''} {selectedKyc.user?.lastName || ''}</h2>
                  <p className="text-sm text-gray-500">Member ID: {selectedKyc.user?.memberId || 'N/A'}</p>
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
                          {renderInfoItem(<Mail className="w-5 h-5 text-blue-500" />, "Email", selectedKyc.user?.email)}
                          {renderInfoItem(<Hash className="w-5 h-5 text-green-500" />, "Member ID", selectedKyc.user?.memberId)}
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

