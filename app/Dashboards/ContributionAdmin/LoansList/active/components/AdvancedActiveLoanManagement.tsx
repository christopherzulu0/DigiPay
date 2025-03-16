"use client"

import React, { useState, useEffect } from "react"
import type { ActiveLoan } from "../types/loan"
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
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { toast } from "@/hooks/use-toast"

// Mock data (in a real application, this would come from an API)
const mockLoans: ActiveLoan[] = [
  {
    id: 1,
    userId: 1,
    loanId: 1,
    loanType: "Personal",
    amount: 10000,
    duration: 12,
    purpose: "Home renovation",
    status: "ACTIVE",
    applicationDate: new Date("2023-01-01"),
    approvedById: 2,
    approvedAt: new Date("2023-01-05"),
    amountPaid: 2500,
    remainingBalance: 7500,
    lastPaymentDate: new Date("2023-05-01"),
    loan: {
      id: 1,
      categoryId: 1,
      name: "Personal Loan",
      amount: 10000,
      duration: 12,
      percentage: 5,
      description: "Low interest personal loan",
    },
    user: {
      id: 1,
      memberId: "M001",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
    },
  },
  {
    id: 2,
    userId: 2,
    loanId: 2,
    loanType: "Business",
    amount: 50000,
    duration: 24,
    purpose: "Expand business operations",
    status: "ACTIVE",
    applicationDate: new Date("2023-02-15"),
    approvedById: 2,
    approvedAt: new Date("2023-02-20"),
    amountPaid: 10000,
    remainingBalance: 40000,
    lastPaymentDate: new Date("2023-06-01"),
    loan: {
      id: 2,
      categoryId: 2,
      name: "Business Loan",
      amount: 50000,
      duration: 24,
      percentage: 7,
      description: "Loan for business expansion",
    },
    user: {
      id: 2,
      memberId: "M002",
      firstName: "Jane",
      lastName: "Smith",
      email: "jane@example.com",
    },
  },
  // Add more mock loans as needed
]

export function AdvancedActiveLoanManagement() {
  const [loans, setLoans] = useState<ActiveLoan[]>(mockLoans)
  const [filteredLoans, setFilteredLoans] = useState<ActiveLoan[]>(mockLoans)
  const [selectedLoan, setSelectedLoan] = useState<ActiveLoan | null>(null)
  const [paymentAmount, setPaymentAmount] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortColumn, setSortColumn] = useState<keyof ActiveLoan>("applicationDate")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  useEffect(() => {
    let result = loans

    // Apply search filter
    if (searchTerm) {
      result = result.filter(
        (loan) =>
          loan.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          loan.loanType.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Apply sorting
    result = result.sort((a, b) => {
      if (a[sortColumn] < b[sortColumn]) return sortDirection === "asc" ? -1 : 1
      if (a[sortColumn] > b[sortColumn]) return sortDirection === "asc" ? 1 : -1
      return 0
    })

    setFilteredLoans(result)
  }, [loans, searchTerm, sortColumn, sortDirection])

  const handlePayment = (loan: ActiveLoan) => {
    setSelectedLoan(loan)
  }

  const submitPayment = () => {
    if (selectedLoan && paymentAmount) {
      const amount = Number.parseFloat(paymentAmount)
      if (isNaN(amount) || amount <= 0) {
        toast({
          title: "Invalid amount",
          description: "Please enter a valid payment amount.",
          variant: "destructive",
        })
        return
      }

      // Update the loan (in a real app, this would be an API call)
      const updatedLoans = loans.map((loan) => {
        if (loan.id === selectedLoan.id) {
          const newAmountPaid = loan.amountPaid + amount
          const newRemainingBalance = loan.remainingBalance - amount
          return {
            ...loan,
            amountPaid: newAmountPaid,
            remainingBalance: newRemainingBalance,
            lastPaymentDate: new Date(),
            status: newRemainingBalance <= 0 ? "PAID" : "ACTIVE",
          }
        }
        return loan
      })

      setLoans(updatedLoans)
      setSelectedLoan(null)
      setPaymentAmount("")

      toast({
        title: "Payment processed",
        description: `Payment of $${amount} has been processed successfully.`,
      })
    }
  }

  const handleSort = (column: keyof ActiveLoan) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage)
  const paginatedLoans = filteredLoans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Active Loan Management</CardTitle>
        <CardDescription>Manage and process payments for active loans</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between mb-4">
          <Input
            placeholder="Search by name or loan type"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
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
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedLoans.map((loan) => (
              <TableRow key={loan.id}>
                <TableCell>{`${loan.user.firstName} ${loan.user.lastName}`}</TableCell>
                <TableCell>{loan.loanType}</TableCell>
                <TableCell>${loan.amount.toFixed(2)}</TableCell>
                <TableCell>${loan.remainingBalance.toFixed(2)}</TableCell>
                <TableCell>{loan.lastPaymentDate?.toLocaleDateString()}</TableCell>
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
      </CardContent>
    </Card>
  )
}

