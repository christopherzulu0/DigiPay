"use client"

import React, { useState, useEffect, useCallback } from "react"
import type { ActiveLoan, LoanFilter, PaymentSchedule } from "../types/loan"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download, RefreshCw } from "lucide-react"
import { format, isWithinInterval } from "date-fns"
import { toast } from "@/hooks/use-toast"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { DateRange } from "react-day-picker"

interface Filters {
  dateRange: DateRange | undefined
  status: string[]
}

interface LoanResponse {
  id: number
  userId: number
  loanId: number
  loanType: string
  amount: number
  duration: number
  purpose: string
  status: string
  applicationDate: string
  approvedById: number
  approvedAt: string
  amountPaid: number
  remainingBalance: number
  lastPaymentDate: string | null
  paymentSchedule?: Array<{
    dueDate: string
    amount: number
    status: string
  }>
  loan: {
    id: number
    categoryId: number
    name: string
    amount: number
    duration: number
    percentage: number
    description: string
  }
  user: {
    id: number
    memberId: string
    firstName: string
    lastName: string
    email: string
  }
}

export function EnhancedActiveLoanManagement() {
  const queryClient = useQueryClient()
  
  const { data: loans, isLoading, error } = useQuery<LoanResponse[]>({
    queryKey: ['activeLoans'],
    queryFn: async () => {
      const response = await axios.get<LoanResponse[]>('/api/loans')
      return response.data.filter(loan => loan.status === 'APPROVED')
    }
  })

  const [filteredLoans, setFilteredLoans] = useState<LoanResponse[]>([])
  const [selectedLoan, setSelectedLoan] = useState<LoanResponse | null>(null)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortColumn, setSortColumn] = useState<keyof LoanResponse>("applicationDate")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [filters, setFilters] = useState<Filters>({
    dateRange: undefined,
    status: []
  })

  // Update filtering logic to run whenever any filter changes
  useEffect(() => {
    if (!loans) return

    let result = [...loans]

    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (loan) =>
          loan.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.loanType.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Apply status filter
    if (filters.status.length > 0) {
      result = result.filter((loan) => filters.status.includes(loan.status))
    }

    // Apply date range filter
    if (filters.dateRange?.from && filters.dateRange?.to) {
      result = result.filter((loan) => {
        const loanDate = new Date(loan.applicationDate)
        const fromDate = filters.dateRange?.from
        const toDate = filters.dateRange?.to
        if (fromDate && toDate) {
          return loanDate >= fromDate && loanDate <= toDate
        }
        return true
      })
    }

    // Apply sorting
    result.sort((a, b) => {
      const aValue = a[sortColumn]
      const bValue = b[sortColumn]
      if (aValue === null || aValue === undefined) return 1
      if (bValue === null || bValue === undefined) return -1
      return sortDirection === "asc" 
        ? aValue < bValue ? -1 : 1
        : aValue > bValue ? -1 : 1
    })

    setFilteredLoans(result)
    // Reset to first page when filters change
    setCurrentPage(1)
  }, [loans, searchTerm, filters, sortColumn, sortDirection])

  const handlePayment = async (loan: LoanResponse) => {
    if (!paymentAmount || isNaN(Number(paymentAmount))) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid payment amount.",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await axios.post('/api/loans/payment', {
        loanId: loan.id,
        amount: Number(paymentAmount),
        paymentMethod: 'MANUAL'
      })

      if (response.data) {
        // Properly type the invalidation
        await queryClient.invalidateQueries({ queryKey: ['activeLoans'] })
        setSelectedLoan(null)
        setPaymentAmount("")
        toast({
          title: "Success",
          description: "Payment processed successfully",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      })
    }
  }

  const handleSort = (column: keyof LoanResponse) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const handleExport = () => {
    const csvContent = [
      ["ID", "Member", "Loan Type", "Amount", "Remaining Balance", "Status", "Last Payment Date"],
      ...filteredLoans.map((loan) => [
        loan.id,
        `${loan.user.firstName} ${loan.user.lastName}`,
        loan.loanType,
        loan.amount,
        loan.remainingBalance,
        loan.status,
        loan.lastPaymentDate ? format(new Date(loan.lastPaymentDate), "yyyy-MM-dd") : "N/A",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "active_loans.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage)
  const paginatedLoans = filteredLoans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  // Update the DateRangePicker component
  const DateRangePickerDemo = () => {
    return (
      <DateRangePicker
        date={filters.dateRange}
        setDate={(date: DateRange | undefined) => {
          setFilters(prev => ({ ...prev, dateRange: date }))
        }}
      />
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Failed to fetch active loans. Please try again later.</AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Active Loan Management</CardTitle>
        <CardDescription>Manage and process payments for active loans with advanced features</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="loans" className="w-full">
          <TabsList>
            <TabsTrigger value="loans">Loans</TabsTrigger>
            <TabsTrigger value="filters">Filters</TabsTrigger>
          </TabsList>
          <TabsContent value="loans">
            <div className="flex justify-between mb-4">
              <Input
                placeholder="Search by name or loan type"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <div className="flex space-x-2">
                <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Items per page" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 per page</SelectItem>
                    <SelectItem value="10">10 per page</SelectItem>
                    <SelectItem value="20">20 per page</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("user")}>
                    Member
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("loanType")}>
                    Loan Type
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("amount")}>
                    Amount
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("remainingBalance")}>
                    Remaining Balance
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("lastPaymentDate")}>
                    Last Payment Date
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("status")}>
                    Status
                  </TableHead>
                  
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedLoans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>{`${loan.user.firstName} ${loan.user.lastName}`}</TableCell>
                    <TableCell>{loan.loanType}</TableCell>
                    <TableCell>ZMW {loan.amount.toFixed(2)}</TableCell>
                    <TableCell>ZMW {loan.remainingBalance.toFixed(2)}</TableCell>
                    <TableCell>{loan.lastPaymentDate ? format(new Date(loan.lastPaymentDate), "yyyy-MM-dd") : "N/A"}</TableCell>
                    <TableCell>{loan.status}</TableCell>
                   
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-end space-x-2 py-4">
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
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
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="filters">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Loan Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4">
                    {["APPROVED", "PAID", "OVERDUE"].map((status) => (
                      <div key={status} className="flex items-center space-x-2">
                        <Checkbox
                          id={`status-${status}`}
                          checked={filters.status.includes(status)}
                          onCheckedChange={(checked) => {
                            setFilters((prev) => ({
                              ...prev,
                              status: checked 
                                ? [...prev.status, status] 
                                : prev.status.filter((s) => s !== status),
                            }))
                          }}
                        />
                        <Label htmlFor={`status-${status}`}>{status}</Label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Application Date Range</CardTitle>
                </CardHeader>
                <CardContent>
                  <DateRangePickerDemo />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

