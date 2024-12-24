'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Filter, UserCheck, UserX, Eye, Download, AlertTriangle, CheckCircle, XCircle, MoreHorizontal, ArrowUpDown } from 'lucide-react'

// Extended mock data (same as before)
const mockKYCData = [
  {
    id: 1,
    userId: 101,
    firstName: 'John',
    lastName: 'Doe',
    nrcPassportNumber: 'AB123456',
    status: 'Pending',
    verifiedDate: null,
    rejectedDate: null,
    residentialAddress: '123 Main St, Lusaka',
    gender: 'Male',
    dob: '1985-05-15',
    primaryContact: '+260 123 456 789',
    email: 'john.doe@example.com',
    dependents: [
      { id: 1, firstName: 'Jane', lastName: 'Doe', relationship: 'Daughter', dob: '2010-03-20' },
      { id: 2, firstName: 'Jack', lastName: 'Doe', relationship: 'Son', dob: '2012-07-10' }
    ],
    mobileMoneyAccounts: [
      { id: 1, network: 'MTN', accountNumber: '260123456789' },
      { id: 2, network: 'Airtel', accountNumber: '260987654321' }
    ],
    bankAccounts: [
      { id: 1, accountName: 'John Doe', accountNumber: '1234567890', bankName: 'First National Bank', sortCode: 'FNB001' }
    ],
    documents: [
      { id: 1, type: 'Payslip', name: 'March 2023 Payslip', uploadDate: '2023-04-01', fileUrl: 'https://example.com/payslip-march-2023.pdf', verificationStatus: 'Verified' },
      { id: 2, type: 'Utility Bill', name: 'Electricity Bill', uploadDate: '2023-03-15', fileUrl: 'https://example.com/electricity-bill.pdf', verificationStatus: 'Pending' },
      { id: 3, type: 'Bank Statement', name: 'Bank Statement Jan-Mar 2023', uploadDate: '2023-04-05', fileUrl: 'https://example.com/bank-statement-q1-2023.pdf', verificationStatus: 'Rejected' }
    ],
    statusHistory: [
      { id: 1, status: 'Submitted', date: '2023-03-01', comment: 'Initial submission' },
      { id: 2, status: 'Under Review', date: '2023-03-05', comment: 'Started review process' },
      { id: 3, status: 'Pending', date: '2023-03-10', comment: 'Awaiting additional documents' }
    ],
    comments: [
      { id: 1, user: 'Alice (Reviewer)', date: '2023-03-05', text: 'Please verify the authenticity of the bank statement.' },
      { id: 2, user: 'Bob (Compliance)', date: '2023-03-07', text: 'The utility bill seems to be outdated. Request a more recent one.' }
    ],
    riskScore: 65,
    lastUpdated: '2023-05-01T10:30:00Z',
    completionPercentage: 80
  },
  // Add more mock data as needed
]

export default function KYCApprovalDashboard() {
  const [kycData, setKycData] = useState(mockKYCData)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [newComment, setNewComment] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' })
  const [selectedApplications, setSelectedApplications] = useState([])
  const [selectedKYC, setSelectedKYC] = useState(null)

  const filteredKYCData = kycData.filter(kyc => 
    (kyc.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
     kyc.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
     kyc.nrcPassportNumber.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter === 'All' || kyc.status === statusFilter)
  )

  const sortedData = [...filteredKYCData].sort((a, b) => {
    if (sortConfig.key !== null) {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1
      }
    }
    return 0
  })

  const handleSort = (key) => {
    let direction = 'ascending'
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending'
    }
    setSortConfig({ key, direction })
  }

  const handleApprove = (id: number) => {
    setKycData(kycData.map(kyc => 
      kyc.id === id ? { 
        ...kyc, 
        status: 'Approved', 
        verifiedDate: new Date().toISOString().split('T')[0],
        statusHistory: [...kyc.statusHistory, { id: kyc.statusHistory.length + 1, status: 'Approved', date: new Date().toISOString().split('T')[0], comment: 'Application approved' }]
      } : kyc
    ))
  }

  const handleReject = (id: number) => {
    setKycData(kycData.map(kyc => 
      kyc.id === id ? { 
        ...kyc, 
        status: 'Rejected', 
        rejectedDate: new Date().toISOString().split('T')[0],
        statusHistory: [...kyc.statusHistory, { id: kyc.statusHistory.length + 1, status: 'Rejected', date: new Date().toISOString().split('T')[0], comment: 'Application rejected' }]
      } : kyc
    ))
  }

  const handleAddComment = (id: number) => {
    if (newComment.trim()) {
      setKycData(kycData.map(kyc => 
        kyc.id === id ? { 
          ...kyc, 
          comments: [...kyc.comments, { id: kyc.comments.length + 1, user: 'Current User', date: new Date().toISOString().split('T')[0], text: newComment.trim() }]
        } : kyc
      ))
      setNewComment('')
    }
  }

  const handleSelectApplication = (id: number) => {
    setSelectedApplications(prev => 
      prev.includes(id) ? prev.filter(appId => appId !== id) : [...prev, id]
    )
  }

  const handleSelectAllApplications = () => {
    setSelectedApplications(
      selectedApplications.length === sortedData.length ? [] : sortedData.map(kyc => kyc.id)
    )
  }

  const calculateSummaryStatistics = () => {
    const total = kycData.length
    const approved = kycData.filter(kyc => kyc.status === 'Approved').length
    const rejected = kycData.filter(kyc => kyc.status === 'Rejected').length
    const pending = total - approved - rejected
    const averageRiskScore = kycData.reduce((sum, kyc) => sum + kyc.riskScore, 0) / total

    return { total, approved, rejected, pending, averageRiskScore }
  }

  const stats = calculateSummaryStatistics()

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">KYC Approval Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Risk Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageRiskScore.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all" className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Applications</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Search className="text-gray-400" />
                  <Input
                placeholder="Search by name or NRC/Passport"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
                  />
                </div>
            <div className="flex items-center space-x-2">
              <Filter className="text-gray-400" />
              <Select onValueChange={setStatusFilter} defaultValue="All">
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={selectedApplications.length === sortedData.length}
                    onCheckedChange={handleSelectAllApplications}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('firstName')}>
                  Name {sortConfig.key === 'firstName' && <ArrowUpDown className="ml-2 h-4 w-4 inline" />}
                </TableHead>
                <TableHead>NRC/Passport</TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('status')}>
                  Status {sortConfig.key === 'status' && <ArrowUpDown className="ml-2 h-4 w-4 inline" />}
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('riskScore')}>
                  Risk Score {sortConfig.key === 'riskScore' && <ArrowUpDown className="ml-2 h-4 w-4 inline" />}
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('completionPercentage')}>
                  Completion {sortConfig.key === 'completionPercentage' && <ArrowUpDown className="ml-2 h-4 w-4 inline" />}
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('lastUpdated')}>
                  Last Updated {sortConfig.key === 'lastUpdated' && <ArrowUpDown className="ml-2 h-4 w-4 inline" />}
                </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
              {sortedData.map((kyc) => (
                <TableRow key={kyc.id}>
                      <TableCell>
                    <Checkbox
                      checked={selectedApplications.includes(kyc.id)}
                      onCheckedChange={() => handleSelectApplication(kyc.id)}
                      aria-label={`Select application  ${kyc.id}`}
                    />
                      </TableCell>
                  <TableCell>{`${kyc.firstName} ${kyc.lastName}`}</TableCell>
                  <TableCell>{kyc.nrcPassportNumber}</TableCell>
                      <TableCell>
                    <Badge variant={kyc.status === 'Approved' ? 'success' : kyc.status === 'Rejected' ? 'destructive' : 'default'}>
                      {kyc.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                    <Badge variant={kyc.riskScore < 50 ? 'success' : kyc.riskScore < 75 ? 'warning' : 'destructive'}>
                      {kyc.riskScore}
                    </Badge>
                      </TableCell>
                  <TableCell>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                      <div 
                        className="bg-blue-600 h-2.5 rounded-full" 
                        style={{ width: `${kyc.completionPercentage}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{kyc.completionPercentage}%</span>
                  </TableCell>
                  <TableCell>{new Date(kyc.lastUpdated).toLocaleString()}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => setSelectedKYC(kyc)}>
                          <Eye className="mr-2 h-4 w-4" />
                          <span>View Details</span>
                        </DropdownMenuItem>
                        {kyc.status === 'Pending' && (
                          <>
                            <DropdownMenuItem onClick={() => handleApprove(kyc.id)}>
                              <UserCheck className="mr-2 h-4 w-4" />
                              <span>Approve</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleReject(kyc.id)}>
                              <UserX className="mr-2 h-4 w-4" />
                              <span>Reject</span>
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          <span>Download Documents</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
        </TabsContent>
        
        {/* Implement similar content for other tabs */}
        <TabsContent value="pending">
          {/* Pending applications content */}
        </TabsContent>
        <TabsContent value="approved">
          {/* Approved applications content */}
        </TabsContent>
        <TabsContent value="rejected">
          {/* Rejected applications content */}
        </TabsContent>
      </Tabs>

      {selectedKYC && (
        <Dialog open={!!selectedKYC} onOpenChange={() => setSelectedKYC(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto flex flex-col">
            <DialogHeader>
              <DialogTitle>KYC Details</DialogTitle>
            </DialogHeader>
            <ScrollArea className="flex-grow pr-4" style={{ height: 'calc(80vh - 120px)' }}>
              <div className="grid gap-6 p-6" style={{ minWidth: 'min-content' }}>
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name</Label>
                      <Input value={`${selectedKYC.firstName} ${selectedKYC.lastName}`} readOnly />
                    </div>
                    <div>
                      <Label>NRC/Passport Number</Label>
                      <Input value={selectedKYC.nrcPassportNumber} readOnly />
                    </div>
                    <div>
                      <Label>Residential Address</Label>
                      <Input value={selectedKYC.residentialAddress} readOnly />
                    </div>
                    <div>
                      <Label>Gender</Label>
                      <Input value={selectedKYC.gender} readOnly />
                    </div>
                    <div>
                      <Label>Date of Birth</Label>
                      <Input value={selectedKYC.dob} readOnly />
                    </div>
                    <div>
                      <Label>Primary Contact</Label>
                      <Input value={selectedKYC.primaryContact} readOnly />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={selectedKYC.email} readOnly />
                    </div>
                    <div>
                      <Label>KYC Status</Label>
                      <Input value={selectedKYC.status} readOnly />
            </div>
          </CardContent>
        </Card>
     
                <Card>
                  <CardHeader>
                    <CardTitle>Dependents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Relationship</TableHead>
                          <TableHead>Date of Birth</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedKYC.dependents.map((dependent) => (
                          <TableRow key={dependent.id}>
                            <TableCell>{`${dependent.firstName} ${dependent.lastName}`}</TableCell>
                            <TableCell>{dependent.relationship}</TableCell>
                            <TableCell>{dependent.dob}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                    <Card>
                  <CardHeader>
                    <CardTitle>Mobile Money Accounts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Network</TableHead>
                          <TableHead>Account Number</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedKYC.mobileMoneyAccounts.map((account) => (
                          <TableRow key={account.id}>
                            <TableCell>{account.network}</TableCell>
                            <TableCell>{account.accountNumber}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                      </CardContent>
                    </Card>

                    <Card>
                  <CardHeader>
                    <CardTitle>Bank Accounts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Account Name</TableHead>
                          <TableHead>Account Number</TableHead>
                          <TableHead>Bank Name</TableHead>
                          <TableHead>Sort Code</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedKYC.bankAccounts.map((account) => (
                          <TableRow key={account.id}>
                            <TableCell>{account.accountName}</TableCell>
                            <TableCell>{account.accountNumber}</TableCell>
                            <TableCell>{account.bankName}</TableCell>
                            <TableCell>{account.sortCode}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                      </CardContent>
                    </Card>

                    <Card>
                  <CardHeader>
                    <CardTitle>Uploaded Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Document Type</TableHead>
                          <TableHead>File Name</TableHead>
                          <TableHead>Upload Date</TableHead>
                          <TableHead>Verification Status</TableHead>
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedKYC.documents.map((document) => (
                          <TableRow key={document.id}>
                            <TableCell>{document.type}</TableCell>
                            <TableCell>{document.name}</TableCell>
                            <TableCell>{document.uploadDate}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={
                                  document.verificationStatus === 'Verified' ? 'success' : 
                                  document.verificationStatus === 'Rejected' ? 'destructive' : 
                                  'warning'
                                }
                              >
                                {document.verificationStatus}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button variant="outline" size="sm" asChild>
                                <a href={document.fileUrl} target="_blank" rel="noopener noreferrer">
                                  <Download className="w-4 h-4 mr-2" />
                                  View
                                </a>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Comment</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedKYC.statusHistory.map((history) => (
                          <TableRow key={history.id}>
                            <TableCell>{history.status}</TableCell>
                            <TableCell>{history.date}</TableCell>
                            <TableCell>{history.comment}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Comments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedKYC.comments.map((comment) => (
                        <div key={comment.id} className="bg-muted p-3 rounded-lg">
                          <div className="font-semibold">{comment.user}</div>
                          <div className="text-sm text-muted-foreground">{comment.date}</div>
                          <div className="mt-2">{comment.text}</div>
                          </div>
                      ))}
                      <div className="flex items-start space-x-2">
                        <Textarea
                          placeholder="Add a comment..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                        />
                        <Button onClick={() => handleAddComment(selectedKYC.id)}>Add Comment</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Risk Assessment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <div className="text-2xl font-bold">{selectedKYC.riskScore}</div>
                      <Badge 
                        variant={selectedKYC.riskScore < 50 ? 'success' : selectedKYC.riskScore < 75 ? 'warning' : 'destructive'}
                      >
                        {selectedKYC.riskScore < 50 ? 'Low Risk' : selectedKYC.riskScore < 75 ? 'Medium Risk' : 'High Risk'}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      This risk score is calculated based on various factors including document verification, credit history, and transaction patterns.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
        </DialogContent>
      </Dialog>
      )}
    </div>
  )
}