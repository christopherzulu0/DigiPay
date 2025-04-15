"use client"

import { useState, useEffect } from "react"
import { Download, MoreHorizontal, Eye, FileText, Ban, RefreshCw, ChevronRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { useQuery } from "@tanstack/react-query"

interface Payment {
  id: string
  date: string
  amount: number
  status: string
  category: string
  gateway: string
  group: string
  payee: string
  reference: string
  description: string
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

interface PaymentsOutProps {
  filters: Filters
  isPreview?: boolean
  onFilterChange: (filters: { tab: string }) => void
}

export function PaymentsOut({ filters, isPreview = false, onFilterChange }: PaymentsOutProps) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  // Construct query parameters
  const queryParams = new URLSearchParams({
    page: page.toString(),
    pageSize: isPreview ? "5" : pageSize.toString(),
    ...(filters.group !== "all" && { group: filters.group }),
    ...(filters.category !== "all" && { category: filters.category }),
    ...(filters.status !== "all" && { status: filters.status }),
    ...(filters.gateway !== "all" && { gateway: filters.gateway }),
    ...(filters.dateRange.from && { fromDate: filters.dateRange.from }),
    ...(filters.dateRange.to && { toDate: filters.dateRange.to }),
  })

  // Fetch data using React Query
  const { data: paymentsData, isLoading } = useQuery<PaymentsResponse>({
    queryKey: ["payments-out", filters, page, pageSize, isPreview],
    queryFn: async () => {
      const response = await fetch(`/api/loan-disbursements?${queryParams}`)
      if (!response.ok) {
        throw new Error("Failed to fetch payments")
      }
      return response.json()
    },
  })

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setPage(1) // Reset to first page when changing page size
  }

  const viewPaymentDetails = (payment: Payment) => {
    setSelectedPayment(payment)
    setIsDetailsOpen(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>
      case "pending":
        return (
          <Badge variant="outline" className="text-yellow-600 border-yellow-600">
            Pending
          </Badge>
        )
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      loan: "Loan Disbursement",
      withdrawal: "Withdrawal",
      expense: "Operational Expense",
      dividend: "Dividend Payment",
      refund: "Refund",
    }
    return labels[category] || category
  }

  const getGatewayLabel = (gateway: string): string => {
    const labels: Record<string, string> = {
      paystack: "Paystack",
      flutterwave: "Flutterwave",
      stripe: "Stripe",
      bank: "Bank Transfer",
      cash: "Cash",
    }
    return labels[gateway] || gateway
  }

  const getGroupName = (groupId: string): string => {
    const groups: Record<string, string> = {
      group1: "Savings Group Alpha",
      group2: "Investment Club Beta",
      group3: "Loan Circle Gamma",
      group4: "Emergency Fund Delta",
    }
    return groups[groupId] || groupId
  }

  return (
    <Card className={isPreview ? "" : "w-full"}>
      <CardHeader className={isPreview ? "pb-2" : ""}>
        <CardTitle className="text-lg flex items-center justify-between">
          <span>Payments Out</span>
          {isPreview && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1 text-xs"
              onClick={() => onFilterChange({ tab: "out" })}
            >
              View All <ChevronRight className="h-3 w-3" />
            </Button>
          )}
        </CardTitle>
        {!isPreview && <CardDescription>All outgoing payments to members and service providers</CardDescription>}
      </CardHeader>
      <CardContent className={isPreview ? "pb-2" : ""}>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                {!isPreview && <TableHead>Payee</TableHead>}
                {!isPreview && <TableHead>Category</TableHead>}
                {!isPreview && <TableHead>Gateway</TableHead>}
                {!isPreview && <TableHead>Group</TableHead>}
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={isPreview ? 5 : 8} className="text-center py-4">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paymentsData?.payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isPreview ? 5 : 8} className="text-center py-4 text-muted-foreground">
                    No payments found matching the current filters
                  </TableCell>
                </TableRow>
              ) : (
                paymentsData?.payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{payment.id}</TableCell>
                    <TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
                    <TableCell>₦{payment.amount.toFixed(2)}</TableCell>
                    {!isPreview && <TableCell>{payment.payee}</TableCell>}
                    {!isPreview && <TableCell>{getCategoryLabel(payment.category)}</TableCell>}
                    {!isPreview && <TableCell>{getGatewayLabel(payment.gateway)}</TableCell>}
                    {!isPreview && <TableCell>{getGroupName(payment.group)}</TableCell>}
                    <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => viewPaymentDetails(payment)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="mr-2 h-4 w-4" />
                            Generate Receipt
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {payment.status === "pending" && (
                            <DropdownMenuItem>
                              <RefreshCw className="mr-2 h-4 w-4" />
                              Mark as Completed
                            </DropdownMenuItem>
                          )}
                          {payment.status === "completed" && (
                            <DropdownMenuItem className="text-red-600">
                              <Ban className="mr-2 h-4 w-4" />
                              Mark as Failed
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {!isPreview && paymentsData && (
        <CardFooter className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {paymentsData.payments.length} of {paymentsData.total} payments
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Pagination
              currentPage={page}
              totalPages={paymentsData.totalPages}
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
          {selectedPayment && <PaymentDetails payment={selectedPayment} type="out" />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            <Button>
              <FileText className="mr-2 h-4 w-4" />
              Generate Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

