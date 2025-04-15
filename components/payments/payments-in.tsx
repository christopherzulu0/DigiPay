"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowUpRight,
  Download,
  MoreHorizontal,
  Eye,
  FileText,
  Ban,
  ChevronRight,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Pagination } from "@/components/payments/pagination"
import { PaymentDetails } from "@/components/payments/payment-details"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { format } from "date-fns"

interface Payment {
  id: string
  date: string
  amount: number
  status: string
  category: string
  gateway: string
  group: string
  payer: string
  reference: string
  description: string
  payerAvatar: string | null
}

interface PaymentsResponse {
  payments: Payment[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

interface Filters {
  group: string
  category: string
  status: string
  gateway: string
  dateRange: {
    from: string | null
    to: string | null
  }
}

export function PaymentsIn({ filters, isPreview = false, onFilterChange, isLoading }: {
  filters: Filters
  isPreview?: boolean
  onFilterChange: (filters: Filters) => void
  isLoading: boolean
}) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: (isPreview ? 5 : pageSize).toString(),
    group: filters.group,
    category: filters.category,
    status: filters.status,
    gateway: filters.gateway,
    ...(filters.dateRange.from && { fromDate: filters.dateRange.from }),
    ...(filters.dateRange.to && { toDate: filters.dateRange.to }),
  })

  const { data: contributionsData, isLoading: isContributionsLoading } = useQuery<PaymentsResponse>({
    queryKey: ["contributions", params.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/contributions?${params}`)
      if (!response.ok) {
        throw new Error("Failed to fetch contributions")
      }
      return response.json()
    },
  })

  const { data: disbursementsData, isLoading: isDisbursementsLoading } = useQuery<PaymentsResponse>({
    queryKey: ["disbursements", params.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/loan-disbursements?${params}`)
      if (!response.ok) {
        throw new Error("Failed to fetch loan disbursements")
      }
      return response.json()
    },
  })

  const { data: loanPaymentsData, isLoading: isLoanPaymentsLoading } = useQuery<PaymentsResponse>({
    queryKey: ["loan-payments", params.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/loans/payment?${params}`)
      if (!response.ok) {
        throw new Error("Failed to fetch loan payments")
      }
      return response.json()
    },
  })

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setPage(1)
  }

  const viewPaymentDetails = (payment: Payment) => {
    setSelectedPayment(payment)
    setIsDetailsOpen(true)
  }

  // Combine and sort payments from all sources
  const allPayments = [
    ...(contributionsData?.payments || []),
    ...(disbursementsData?.payments || []),
    ...(loanPaymentsData?.payments || []),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const totalPayments = (contributionsData?.total || 0) + (disbursementsData?.total || 0) + (loanPaymentsData?.total || 0)
  const totalPages = Math.ceil(totalPayments / (isPreview ? 5 : pageSize))

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-green-500"></div>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-300">
              Completed
            </Badge>
          </div>
        )
      case "pending":
        return (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
            <Badge
              variant="outline"
              className="text-yellow-600 border-yellow-600 hover:bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300"
            >
              Pending
            </Badge>
          </div>
        )
      case "failed":
        return (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-red-500"></div>
            <Badge
              variant="destructive"
              className="bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-300"
            >
              Failed
            </Badge>
          </div>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      loan: "Loan Repayment",
      contribution: "Monthly Contribution",
      fee: "Service Fee",
      interest: "Interest Income",
      deposit: "Deposit",
      "loan disbursement": "Loan Disbursement",
    }
    return labels[category] || category
  }

  const getGatewayLabel = (gateway: string) => {
    const labels: Record<string, string> = {
      paystack: "Paystack",
      flutterwave: "Flutterwave",
      stripe: "Stripe",
      bank: "Bank Transfer",
      cash: "Cash",
    }
    return labels[gateway] || gateway
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  const renderSkeletonRows = () => {
    return Array(isPreview ? 5 : 10)
      .fill(0)
      .map((_, index) => (
        <TableRow key={`skeleton-${index}`}>
          <TableCell>
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          {!isPreview && (
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
          )}
          {!isPreview && (
            <TableCell>
              <Skeleton className="h-4 w-32" />
            </TableCell>
          )}
          {!isPreview && (
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
          )}
          {!isPreview && (
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
          )}
          <TableCell>
            <Skeleton className="h-6 w-20 rounded-full" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="h-8 w-8 rounded-full ml-auto" />
          </TableCell>
        </TableRow>
      ))
  }

  const clearFilters = () => {
    onFilterChange({
      group: "all",
      category: "all",
      status: "all",
      gateway: "all",
      dateRange: { from: null, to: null },
    })
  }

  return (
    <Card className={`overflow-hidden border-0 shadow-md ${isPreview ? "" : "w-full"}`}>
      <CardHeader
        className={`bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-b ${isPreview ? "pb-2" : ""}`}
      >
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900">
              <ArrowUpRight className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
            <span>Payments In</span>
          </div>
          {isPreview && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1 text-xs hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900 dark:hover:text-green-400"
              onClick={() => onFilterChange(filters)}
            >
              View All <ChevronRight className="h-3 w-3" />
            </Button>
          )}
        </CardTitle>
        {!isPreview && <CardDescription>All incoming payments from members and other sources</CardDescription>}
      </CardHeader>
      <CardContent className={isPreview ? "pb-2 p-0" : "p-0"}>
        <div className="rounded-md">
          <Table>
            <TableHeader className="bg-gray-50 dark:bg-gray-800">
              <TableRow>
                <TableHead>Reference No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                {!isPreview && <TableHead>Payer</TableHead>}
                {!isPreview && <TableHead>Category</TableHead>}
                {!isPreview && <TableHead>Gateway</TableHead>}
                {!isPreview && <TableHead>Group</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading || isContributionsLoading || isDisbursementsLoading || isLoanPaymentsLoading ? (
                renderSkeletonRows()
              ) : (
                <>
                  {allPayments.map((payment, index) => (
                    <motion.tr
                      key={payment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      className="group hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                      onClick={() => viewPaymentDetails(payment)}
                    >
                      <TableCell className="font-medium">{payment.id}</TableCell>
                      <TableCell className="font-medium">
                        {format(new Date(payment.date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="font-semibold text-green-600 dark:text-green-400">
                        K {payment.amount.toFixed(2)}
                      </TableCell>
                      {!isPreview && (
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={payment.payerAvatar || undefined} />
                              <AvatarFallback className="text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                                {payment.payer
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span>{payment.payer}</span>
                          </div>
                        </TableCell>
                      )}
                      {!isPreview && <TableCell>{getCategoryLabel(payment.category)}</TableCell>}
                      {!isPreview && <TableCell>{getGatewayLabel(payment.gateway)}</TableCell>}
                      {!isPreview && <TableCell>{payment.group}</TableCell>}
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation()
                                viewPaymentDetails(payment)
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            {/* <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                              <FileText className="mr-2 h-4 w-4" />
                              Generate Receipt
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {payment.status === "pending" && (
                              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                Mark as Completed
                              </DropdownMenuItem>
                            )}
                            {payment.status === "completed" && (
                              <DropdownMenuItem className="text-red-600" onClick={(e) => e.stopPropagation()}>
                                <Ban className="mr-2 h-4 w-4" />
                                Mark as Failed
                              </DropdownMenuItem>
                            )} */}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
                  {allPayments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={isPreview ? 5 : 8} className="text-center py-8 text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 rounded-full bg-gray-100 dark:bg-gray-800">
                            <SearchIcon className="h-6 w-6 text-gray-400" />
                          </div>
                          <p>No payments found matching the current filters</p>
                          <Button variant="link" onClick={clearFilters}>
                            Clear filters
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {!isPreview && (
        <CardFooter className="flex items-center justify-between p-4 border-t bg-gray-50 dark:bg-gray-800">
          <div className="text-sm text-muted-foreground">
            Showing {allPayments.length} of {totalPayments} payments
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 gap-1">
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              pageSize={pageSize}
            />
          </div>
        </CardFooter>
      )}

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
            <DialogDescription>Detailed information about payment {selectedPayment?.id}</DialogDescription>
          </DialogHeader>
          {selectedPayment && <PaymentDetails payment={selectedPayment} type="in" />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            <Button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white">
              <FileText className="mr-2 h-4 w-4" />
              Generate Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

// This component is used in the empty state
function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

