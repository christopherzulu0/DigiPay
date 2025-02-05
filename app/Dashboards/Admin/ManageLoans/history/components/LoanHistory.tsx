"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import type { UserLoanHistory, LoanHistoryEntry, LoanFilter, LoanHistoryStats, LoanStatus } from "../types/loan"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  BarChart2,
  Edit,
  Trash,
  DollarSign,
  Calculator,
  PieChart,
  Loader2,
} from "lucide-react"
import { format, isWithinInterval } from "date-fns"
import { Bar } from "react-chartjs-2"
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toast } from "@/hooks/use-toast"
import { DateRange } from "react-day-picker"

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const LOAN_STATUSES: LoanStatus[] = ["APPROVED", "PAID", "OVERDUE", "PENDING", "ACTIVE"]

export function LoanHistory() {
  const queryClient = useQueryClient()

  const { data: userHistory, isLoading, error } = useQuery<UserLoanHistory>({
    queryKey: ['loanHistory'],
    queryFn: async () => {
      try {
        const response = await axios.get<UserLoanHistory>('/api/loans/history', {
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        // Transform dates from strings to Date objects
        const transformedData = {
          ...response.data,
          loans: response.data.loans.map(loan => ({
            ...loan,
            applicationDate: new Date(loan.applicationDate),
            approvedAt: loan.approvedAt ? new Date(loan.approvedAt) : undefined,
            lastPaymentDate: loan.lastPaymentDate ? new Date(loan.lastPaymentDate) : undefined,
            nextPaymentDue: loan.nextPaymentDue ? new Date(loan.nextPaymentDue) : undefined,
            paymentSchedule: loan.paymentSchedule.map(payment => ({
              ...payment,
              dueDate: new Date(payment.dueDate)
            }))
          }))
        }
        
        return transformedData
      } catch (error) {
        console.error('Error fetching loan history:', error)
        if (axios.isAxiosError(error)) {
          throw new Error(error.response?.data?.message || 'Failed to fetch loan history')
        }
        throw error
      }
    },
    retry: 1,
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchOnWindowFocus: false
  })

  const [filteredLoans, setFilteredLoans] = useState<LoanHistoryEntry[]>([])
  const [filters, setFilters] = useState<LoanFilter>({
    status: [],
    loanType: [],
    amountRange: [0, 100000],
    dateRange: undefined,
  })
  const [sortColumn, setSortColumn] = useState<keyof LoanHistoryEntry>("applicationDate")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [selectedLoan, setSelectedLoan] = useState<LoanHistoryEntry | null>(null)
  const [showStats, setShowStats] = useState(false)

  const loanTypes = useMemo(() => {
    if (!userHistory?.loans) return []
    const types = new Set(userHistory.loans.map((loan: LoanHistoryEntry) => loan.loanType))
    return Array.from(types) as string[]
  }, [userHistory?.loans])

  const statuses = useMemo(() => {
    if (!userHistory?.loans) return []
    const statusSet = new Set(userHistory.loans.map((loan: LoanHistoryEntry) => loan.status))
    return Array.from(statusSet) as LoanStatus[]
  }, [userHistory?.loans])

  const stats: LoanHistoryStats = useMemo(() => {
    const initialStats: LoanHistoryStats = {
      totalLoans: filteredLoans.length,
      totalAmount: 0,
      averageAmount: 0,
      statusDistribution: {} as Record<LoanStatus, number>
    }

    if (filteredLoans.length === 0) return initialStats

    const totalAmount = filteredLoans.reduce((sum, loan) => sum + loan.amount, 0)

    return {
      totalLoans: filteredLoans.length,
      totalAmount,
      averageAmount: totalAmount / filteredLoans.length,
      statusDistribution: filteredLoans.reduce((acc, loan) => {
        acc[loan.status] = (acc[loan.status] || 0) + 1
        return acc
      }, {} as Record<LoanStatus, number>),
    }
  }, [filteredLoans])

  useEffect(() => {
    if (!userHistory?.loans) return
    let result = [...userHistory.loans]

    // Apply status filter
    if (filters.status.length > 0) {
      result = result.filter((loan) => filters.status.includes(loan.status))
    }

    // Apply loan type filter
    if (filters.loanType.length > 0) {
      result = result.filter((loan) => filters.loanType.includes(loan.loanType))
    }

    // Apply amount range filter
    result = result.filter((loan) => loan.amount >= filters.amountRange[0] && loan.amount <= filters.amountRange[1])

    // Apply date range filter
    if (filters.dateRange?.from && filters.dateRange?.to) {
      result = result.filter((loan) =>
        isWithinInterval(loan.applicationDate, { 
          start: filters.dateRange!.from!, 
          end: filters.dateRange!.to! 
        }),
      )
    }

    // Apply sorting with proper type checking
    result.sort((a, b) => {
      const aValue = a[sortColumn]
      const bValue = b[sortColumn]
      
      if (aValue === undefined || aValue === null) return 1
      if (bValue === undefined || bValue === null) return -1
      
      return sortDirection === "asc" 
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue))
    })

    setFilteredLoans(result)
    setCurrentPage(1)
  }, [userHistory?.loans, filters, sortColumn, sortDirection])

  const handleSort = (column: keyof LoanHistoryEntry) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const handleExport = () => {
    if (!filteredLoans.length) return

    const csvContent = [
      ["ID", "Loan Type", "Amount", "Status", "Application Date", "Purpose"],
      ...filteredLoans.map((loan) => [
        loan.id,
        loan.loanType,
        loan.amount,
        loan.status,
        format(loan.applicationDate, "yyyy-MM-dd"),
        loan.purpose,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "loan_history.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDeleteLoan = async (loanId: number) => {
    try {
      const response = await axios.delete(`/api/loans/${loanId}`, {
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (response.status === 200) {
        await queryClient.invalidateQueries({ queryKey: ['loanHistory'] })
        toast({
          title: "Success",
          description: "Loan deleted successfully",
        })
      }
    } catch (error) {
      console.error('Error deleting loan:', error)
      toast({
        title: "Error",
        description: axios.isAxiosError(error) 
          ? error.response?.data?.message || "Failed to delete loan"
          : "Failed to delete loan",
        variant: "destructive",
      })
    }
  }

  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage)
  const paginatedLoans = filteredLoans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const chartData = {
    labels: Object.keys(stats.statusDistribution),
    datasets: [
      {
        label: "Number of Loans",
        data: Object.values(stats.statusDistribution),
        backgroundColor: [
          "rgba(255, 99, 132, 0.6)",
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(75, 192, 192, 0.6)",
          "rgba(153, 102, 255, 0.6)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Loan Status Distribution",
        font: {
          size: 16,
          weight: "bold" as "bold" | "normal",
        },
      },
    },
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
        <AlertDescription>Failed to fetch loan history. Please try again later.</AlertDescription>
      </Alert>
    )
  }

  if (!userHistory) {
    return (
      <Alert>
        <AlertTitle>No Data</AlertTitle>
        <AlertDescription>No loan history available.</AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Loan History</CardTitle>
        <CardDescription>
          View loan history for {userHistory.user.firstName} {userHistory.user.lastName}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4 mb-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label>Loan Types</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {loanTypes.map((type: string) => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={`type-${type}`}
                      checked={filters.loanType.includes(type)}
                      onCheckedChange={(checked: boolean) => {
                        setFilters((prev) => ({
                          ...prev,
                          loanType: checked ? [...prev.loanType, type] : prev.loanType.filter((t) => t !== type),
                        }))
                      }}
                    />
                    <label htmlFor={`type-${type}`}>{type}</label>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Statuses</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {LOAN_STATUSES.map((status: LoanStatus) => (
                  <div key={status} className="flex items-center space-x-2">
                    <Checkbox
                      id={`status-${status}`}
                      checked={filters.status.includes(status)}
                      onCheckedChange={(checked: boolean) => {
                        setFilters((prev) => ({
                          ...prev,
                          status: checked ? [...prev.status, status] : prev.status.filter((s) => s !== status),
                        }))
                      }}
                    />
                    <label htmlFor={`status-${status}`}>{status}</label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label>Amount Range</Label>
              <Slider
                min={0}
                max={100000}
                step={1000}
                value={filters.amountRange}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, amountRange: value as [number, number] }))}
                className="mt-2"
              />
              <div className="flex justify-between mt-1">
                <span>ZMW {filters.amountRange[0]}</span>
                <span>ZMW {filters.amountRange[1]}</span>
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Date Range</Label>
              <DateRangePicker
                className="w-full"
                date={filters.dateRange}
                setDate={(date: DateRange | undefined) => {
                  setFilters((prev) => ({ ...prev, dateRange: date }))
                }}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-between items-center mb-4">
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
          <Button onClick={() => setShowStats(!showStats)}>
            <BarChart2 className="mr-2 h-4 w-4" />
            {showStats ? "Hide" : "Show"} Stats
          </Button>
        </div>
        {showStats && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Loan Statistics</CardTitle>
              <CardDescription>Overview of your loan portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-6">
                    <DollarSign className="h-12 w-12 text-blue-500 mb-2" />
                    <CardTitle className="text-2xl font-bold">{stats.totalLoans}</CardTitle>
                    <CardDescription>Total Loans</CardDescription>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-6">
                    <Calculator className="h-12 w-12 text-green-500 mb-2" />
                    <CardTitle className="text-2xl font-bold">ZMW {stats.totalAmount.toLocaleString()}</CardTitle>
                    <CardDescription>Total Amount</CardDescription>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-6">
                    <PieChart className="h-12 w-12 text-purple-500 mb-2" />
                    <CardTitle className="text-2xl font-bold">ZMW {stats.averageAmount.toLocaleString()}</CardTitle>
                    <CardDescription>Average Amount</CardDescription>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-6">
                    <BarChart2 className="h-12 w-12 text-orange-500 mb-2" />
                    <CardTitle className="text-2xl font-bold">{Object.keys(stats.statusDistribution).length}</CardTitle>
                    <CardDescription>Loan Statuses</CardDescription>
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardContent className="p-6">
                  <Bar data={chartData} options={chartOptions} />
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        )}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => handleSort("loanType")}>
                Loan Type
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort("amount")}>
                Amount
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort("status")}>
                Status
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort("applicationDate")}>
                Application Date
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort("purpose")}>
                Purpose
              </TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedLoans.map((loan) => (
              <TableRow key={loan.id}>
                <TableCell>{loan.loanType}</TableCell>
                <TableCell>ZMW {loan.amount.toFixed(2)}</TableCell>
                <TableCell>{loan.status}</TableCell>
                <TableCell>{format(loan.applicationDate, "MMM d, yyyy")}</TableCell>
                <TableCell>{loan.purpose}</TableCell>
                <TableCell>
                  <div className="flex space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedLoan(loan)}>
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Loan Details</DialogTitle>
                          <DialogDescription>Detailed information about the selected loan.</DialogDescription>
                        </DialogHeader>
                        {selectedLoan && (
                          <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="loan-type" className="text-right">
                                Loan Type
                              </Label>
                              <div id="loan-type" className="col-span-3">
                                {selectedLoan.loanType}
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="amount" className="text-right">
                                Amount
                              </Label>
                              <div id="amount" className="col-span-3">
                                ZMW {selectedLoan.amount.toFixed(2)}
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="status" className="text-right">
                                Status
                              </Label>
                              <div id="status" className="col-span-3">
                                {selectedLoan.status}
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="application-date" className="text-right">
                                Application Date
                              </Label>
                              <div id="application-date" className="col-span-3">
                                {format(selectedLoan.applicationDate, "MMMM d, yyyy")}
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="purpose" className="text-right">
                                Purpose
                              </Label>
                              <div id="purpose" className="col-span-3">
                                {selectedLoan.purpose}
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="duration" className="text-right">
                                Duration
                              </Label>
                              <div id="duration" className="col-span-3">
                                {selectedLoan.duration} months
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="interest-rate" className="text-right">
                                Interest Rate
                              </Label>
                              <div id="interest-rate" className="col-span-3">
                                {selectedLoan.loan.percentage}%
                              </div>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                    {/* <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleDeleteLoan(loan.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button> */}
                  </div>
                </TableCell>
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
      </CardContent>
    </Card>
  )
}

