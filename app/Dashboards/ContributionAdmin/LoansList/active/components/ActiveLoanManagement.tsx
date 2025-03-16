"use client"

import React, { useState } from "react"
import type { Loan, LoanApplication, User } from "../types/loan"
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
import { toast } from "@/hooks/use-toast"




export function ActiveLoanManagement() {
  const [loans, setLoans] = useState()
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [paymentAmount, setPaymentAmount] = useState("")

  const handlePayment = (loanId: number) => {
    const loan = loans.find((l) => l.id === loanId)
    if (loan) {
      setSelectedLoan(loan)
    }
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

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Active Loan Management</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Loan Type</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Remaining Balance</TableHead>
            <TableHead>Last Payment Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((loan) => (
            <TableRow key={loan.id}>
              <TableCell>{`${loan.user.firstName} ${loan.user.lastName}`}</TableCell>
              <TableCell>{loan.loan.name}</TableCell>
              <TableCell>ZMW {loan.amount.toFixed(2)}</TableCell>
              <TableCell>ZMW {loan.remainingBalance.toFixed(2)}</TableCell>
              <TableCell>{loan.lastPaymentDate?.toLocaleDateString()}</TableCell>
              <TableCell>{loan.status}</TableCell>
              
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

