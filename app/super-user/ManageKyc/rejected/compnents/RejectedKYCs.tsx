"use client"

import { useState, useEffect, useCallback } from "react"
import { format } from "date-fns"
import { DateRange } from "react-day-picker"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import type { Member, KYC, KYCFilter, QuickAction } from "../types/kyc"
import {
  AlertCircle,
  Calendar,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  MoreHorizontal,
  Download,
  Eye,
  RefreshCw,
  Trash2,
  Loader2
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function RejectedKYCs() {
  const [filters, setFilters] = useState<KYCFilter>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)
  const [searchTerm, setSearchTerm] = useState("")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [selectedKYC, setSelectedKYC] = useState<KYC | null>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)

  // Fetch KYC data
  const { data: kycData, isLoading, isError, error } = useQuery({
    queryKey: ['kyc'],
    queryFn: async () => {
      const response = await axios.get('/api/kyc')
      return response.data
    }
  })

  const filteredKYCs = useCallback(() => {
    if (!kycData) return []
    
    return kycData.filter((kyc: KYC) => {
      if (kyc.status !== "REJECTED") return false
      if (searchTerm && !`${kyc.idType} ${kyc.employmentStatus} ${kyc.user.firstName} ${kyc.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()))
        return false
      if (filters.memberId && kyc.user.memberId !== filters.memberId) return false
      if (filters.documentType && kyc.idType !== filters.documentType) return false
      if (dateRange && dateRange.from && dateRange.to) {
        const rejectionDate = new Date(kyc.rejectedDate || '')
        if (rejectionDate < dateRange.from || rejectionDate > dateRange.to) return false
      }
      return true
    })
  }, [kycData, filters, searchTerm, dateRange])

  const paginatedKYCs = filteredKYCs().slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  const totalPages = Math.ceil(filteredKYCs().length / itemsPerPage)

  const handleQuickAction = async (action: QuickAction, kyc: KYC) => {
    try {
      switch (action) {
        case "view":
          setSelectedKYC(kyc)
          setIsViewDialogOpen(true)
          break
        case "resubmit":
          await axios.put(`/api/kyc`, {
            id: kyc.id,
            status: "PENDING"
          })
          toast({
            title: "KYC Resubmitted",
            description: `KYC for ${kyc.user.firstName} ${kyc.user.lastName} has been resubmitted.`,
          })
          break
        case "delete":
          await axios.delete(`/api/kyc/${kyc.id}`)
          toast({
            title: "KYC Deleted",
            description: `KYC for ${kyc.user.firstName} ${kyc.user.lastName} has been deleted.`,
          })
          break
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An error occurred while performing the action.",
      })
    }
  }

  const exportToCSV = () => {
    const headers = ["ID", "Member", "Document Type", "Submission Date", "Rejection Date", "Employment Status", "Annual Income"]
    const csvContent = [
      headers.join(","),
      ...filteredKYCs().map((kyc: KYC) =>
        [
          kyc.id,
          `${kyc.user.firstName} ${kyc.user.lastName}`,
          kyc.idType,
          format(new Date(kyc.createdAt), "yyyy-MM-dd"),
          format(new Date(kyc.rejectedDate || ''), "yyyy-MM-dd"),
          kyc.employmentStatus,
          kyc.annualIncome,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "rejected_kycs.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "Failed to load KYC data"}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl">Rejected KYCs</CardTitle>
              <CardDescription>View and manage rejected Know Your Customer applications</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Rejected KYCs</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{filteredKYCs().length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Most Common Document</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Object.entries(
                    filteredKYCs().reduce<Record<string, number>>(
                      (acc, kyc: KYC) => {
                        acc[kyc.idType] = (acc[kyc.idType] || 0) + 1
                        return acc
                      },
                      {},
                    ),
                  ).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Processing Time</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(
                    filteredKYCs().reduce(
                      (acc, kyc) =>
                        acc + (new Date(kyc.rejectedDate || '').getTime() - new Date(kyc.createdAt).getTime()) / (1000 * 60 * 60 * 24),
                      0,
                    ) / filteredKYCs().length || 0,
                  )}{" "}
                  days
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Rejections</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {
                    filteredKYCs().filter((kyc) => {
                      const oneWeekAgo = new Date()
                      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
                      return new Date(kyc.rejectedDate || '') >= oneWeekAgo
                    }).length
                  }
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="mr-2 h-4 w-4" /> Export CSV
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search KYCs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({})
                  setSearchTerm("")
                  setDateRange(undefined)
                }}
              >
                <Filter className="mr-2 h-4 w-4" /> Clear Filters
              </Button>
            </div>
          </div>

          <div className="space-y-4 mb-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Label>Member</Label>
                <Select
                  value={filters.memberId || "all"}
                  onValueChange={(value) => setFilters({ ...filters, memberId: value === "all" ? undefined : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by member" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Members</SelectItem>
                    {kycData && Array.from(new Set(kycData.map((kyc: KYC) => kyc.user))).map((user: Member) => (
                      <SelectItem key={`member-${user.id}`} value={user.memberId}>
                        {user.firstName} {user.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <Label>Document Type</Label>
                <Select
                  value={filters.documentType || "all"}
                  onValueChange={(value) => setFilters({ ...filters, documentType: value === "all" ? undefined : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by document type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {kycData && Array.from(new Set(kycData.map((kyc: KYC) => kyc.idType))).map((type: string) => (
                      <SelectItem key={`type-${type}`} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Date Range</Label>
              <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Document Type</TableHead>
                <TableHead>Submission Date</TableHead>
                <TableHead>Rejection Date</TableHead>
                <TableHead>Employment Status</TableHead>
                <TableHead>Annual Income</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedKYCs.map((kyc: KYC) => (
                <TableRow key={`kyc-${kyc.id}`}>
                  <TableCell>{kyc.user.firstName} {kyc.user.lastName}</TableCell>
                  <TableCell>{kyc.idType}</TableCell>
                  <TableCell>{format(new Date(kyc.createdAt), "MMM d, yyyy")}</TableCell>
                  <TableCell>{kyc.rejectedDate ? format(new Date(kyc.rejectedDate), "MMM d, yyyy") : "N/A"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{kyc.employmentStatus}</Badge>
                  </TableCell>
                  <TableCell>ZMK {kyc.annualIncome.toLocaleString()}</TableCell>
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
                        <DropdownMenuItem onClick={() => handleQuickAction("view", kyc)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleQuickAction("resubmit", kyc)}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Resubmit KYC
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleQuickAction("delete", kyc)} className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete KYC
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="flex-1 text-sm text-muted-foreground">
              Showing {paginatedKYCs.length} of {filteredKYCs().length} rejected KYCs
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <div className="text-sm font-medium">
                Page {currentPage} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>KYC Details</DialogTitle>
            <DialogDescription>
              Detailed information about the KYC application
            </DialogDescription>
          </DialogHeader>

          {selectedKYC && (
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="employment">Employment</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="dates">Dates</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Member Name</Label>
                    <div className="font-medium">
                      {selectedKYC.user.firstName} {selectedKYC.user.lastName}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Member ID</Label>
                    <div className="font-medium">{selectedKYC.user.memberId}</div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <div className="font-medium">{selectedKYC.user.email}</div>
                  </div>
                  <div className="space-y-2">
                    <Label>ID Type</Label>
                    <div className="font-medium">{selectedKYC.idType}</div>
                  </div>
                  <div className="space-y-2">
                    <Label>ID Number</Label>
                    <div className="font-medium">{selectedKYC.idNumber}</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="employment" className="mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Employment Status</Label>
                    <div className="font-medium">{selectedKYC.employmentStatus}</div>
                  </div>
                  {selectedKYC.employerName && (
                    <div className="space-y-2">
                      <Label>Employer Name</Label>
                      <div className="font-medium">{selectedKYC.employerName}</div>
                    </div>
                  )}
                  {selectedKYC.employmentDuration && (
                    <div className="space-y-2">
                      <Label>Employment Duration</Label>
                      <div className="font-medium">{selectedKYC.employmentDuration}</div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Annual Income</Label>
                    <div className="font-medium">ZMK {selectedKYC.annualIncome.toLocaleString()}</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>ID Document</Label>
                    {selectedKYC.idImage && (
                      <div className="p-2 bg-secondary rounded-md">
                        <a 
                          href={selectedKYC.idImage} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center text-sm text-blue-600 hover:underline"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View ID Document
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Payslips</Label>
                    <div className="space-y-2">
                      {selectedKYC.payslips.map((url, index) => (
                        <div key={`payslip-${index}`} className="p-2 bg-secondary rounded-md">
                          <a 
                            href={url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center text-sm text-blue-600 hover:underline"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Payslip {index + 1}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Bank Statements</Label>
                    <div className="space-y-2">
                      {selectedKYC.bankStatements.map((url, index) => (
                        <div key={`statement-${index}`} className="p-2 bg-secondary rounded-md">
                          <a 
                            href={url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center text-sm text-blue-600 hover:underline"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Bank Statement {index + 1}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="dates" className="mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Submission Date</Label>
                    <div className="font-medium">
                      {format(new Date(selectedKYC.createdAt), "PPP")}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Rejection Date</Label>
                    <div className="font-medium">
                      {selectedKYC.rejectedDate 
                        ? format(new Date(selectedKYC.rejectedDate), "PPP")
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

