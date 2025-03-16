"use client"

import React, { useState, useCallback, useMemo } from "react"
import { format } from "date-fns"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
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
  DialogTrigger,
} from "@/components/ui/dialog"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Loader2, DollarSign, Calendar, Filter, Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import type { Payment, PaymentFilter, PaymentResponse } from "../types/payments"

const paymentTypes = ["Membership Fee", "Event Fee", "Donation", "Other"]
const paymentStatuses = ["Pending", "Approved", "Failed"]

export function MemberPayments() {
  const { data: paymentData, isLoading, error } = useQuery<PaymentResponse>({
    queryKey: ['payments'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/contributions/history')
        return {
          contributions: response.data.contributions.map((payment: Payment) => ({
            ...payment,
            date: new Date(payment.date)
          }))
        }
      } catch (error) {
        console.error('Error fetching payments:', error)
        throw error
      }
    }
  })

  const [filters, setFilters] = useState<PaymentFilter>({})
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)

  // Get unique members from payments
  const uniqueMembers = useMemo(() => {
    if (!paymentData?.contributions) return []
    const membersMap = new Map()
    paymentData.contributions.forEach((payment) => {
      if (payment.user) {
        membersMap.set(payment.user.memberId, payment.user)
      }
    })
    return Array.from(membersMap.values())
  }, [paymentData?.contributions])

  const filteredPayments = useCallback(() => {
    if (!paymentData?.contributions) return []
    
    return paymentData.contributions.filter((payment: Payment) => {
      if (filters.memberId && payment.user?.memberId !== filters.memberId) return false
      if (filters.type && payment.type !== filters.type) return false
      if (filters.status && payment.status !== filters.status) return false
      if (filters.dateRange && filters.dateRange.from && filters.dateRange.to) {
        const paymentDate = new Date(payment.date)
        if (paymentDate < filters.dateRange.from || paymentDate > filters.dateRange.to) return false
      }
      if (filters.amountRange) {
        if (payment.amount < filters.amountRange[0] || payment.amount > filters.amountRange[1]) return false
      }
      return true
    })
  }, [paymentData?.contributions, filters])

  const paginatedPayments = filteredPayments().slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  const totalPages = Math.ceil(filteredPayments().length / itemsPerPage)

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center p-8">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span>Loading payments...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Failed to fetch payments. Please try again later.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Contribution Payments</CardTitle>
        <CardDescription>View and manage payments made by members</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mb-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label>Member</Label>
              <Select
                value={filters.memberId || "all"}
                onValueChange={(value: string) => setFilters({ ...filters, memberId: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by member" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Members</SelectItem>
                  {uniqueMembers.map((member) => (
                    <SelectItem key={member.memberId} value={member.memberId}>
                      {member.firstName} {member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Payment Type</Label>
              <Select 
                value={filters.type || "all"} 
                onValueChange={(value: string) => setFilters({ ...filters, type: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {paymentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Status</Label>
              <Select 
                value={filters.status || "all"} 
                onValueChange={(value: string) => setFilters({ ...filters, status: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {paymentStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Label>Date Range</Label>
              <DateRangePicker
                date={filters.dateRange}
                setDate={(date) => setFilters({ ...filters, dateRange: date })}
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <Label>Amount Range</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.amountRange?.[0] || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      amountRange: [
                        Number(e.target.value),
                        filters.amountRange?.[1] || Number.POSITIVE_INFINITY,
                      ],
                    })
                  }
                  className="w-24"
                />
                <span>to</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.amountRange?.[1] || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      amountRange: [filters.amountRange?.[0] || 0, Number(e.target.value)],
                    })
                  }
                  className="w-24"
                />
              </div>
            </div>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Description</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPayments.map((payment: Payment) => (
              <TableRow key={payment.id}>
                <TableCell>
                  {payment.user ? `${payment.user.firstName} ${payment.user.lastName}` : 'Unknown Member'}
                </TableCell>
                <TableCell>ZMW {payment.amount.toFixed(2)}</TableCell>
                <TableCell>{format(payment.date, "MMM d, yyyy")}</TableCell>
                <TableCell>{payment.type}</TableCell>
                <TableCell>
                  <Badge
                    className={
                      payment.status === "Approved"
                        ? "bg-green-100 text-green-800"
                        : payment.status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }
                  >
                    {payment.status}
                  </Badge>
                </TableCell>
                <TableCell>{payment.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            Showing {paginatedPayments.length} of {filteredPayments().length} payments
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
  )
}

