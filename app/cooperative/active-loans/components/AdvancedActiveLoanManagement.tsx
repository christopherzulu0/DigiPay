"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Label } from "@/components/ui/label"

type ActiveLoan = {
  id: string
  applicationDate: string
  amount: number
  duration: number
  status: string
  amountPaid: number
  remainingBalance: number
  paymentSchedule: {
    dueDate: string
    amount: number
    status: string
  }[]
  user: {
    firstName: string
    lastName: string
    email: string
    memberId: string
  }
  loan: {
    name: string
    percentage: number
  }
}

export function AdvancedActiveLoanManagement() {
  const [activeLoans, setActiveLoans] = useState<ActiveLoan[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  const fetchActiveLoans = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/cooperative/loans/active")
      if (!response.ok) {
        throw new Error("Failed to fetch active loans")
      }
      const data = await response.json()
      setActiveLoans(data)
    } catch (error) {
      setError("Failed to load active loans")
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load active loans"
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async (loanId: string, amount: number) => {
    try {
      setLoading(true)
      const response = await fetch("/api/cooperative/loans/active", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          loanId,
          amount
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to process payment")
      }

      const data = await response.json()
      toast({
        title: "Success",
        description: data.message
      })
      
      // Refresh active loans list
      fetchActiveLoans()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process payment"
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Loans</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Loan Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Next Payment</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeLoans.map((loan) => {
              const nextPayment = loan.paymentSchedule.find(p => p.status === "PENDING")
              return (
                <TableRow key={loan.id}>
                  <TableCell>
                    {loan.user.firstName} {loan.user.lastName}
                    <br />
                    <span className="text-sm text-muted-foreground">
                      {loan.user.memberId}
                    </span>
                  </TableCell>
                  <TableCell>{loan.loan.name}</TableCell>
                  <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(loan.amount)}</TableCell>
                  <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(loan.amountPaid)}</TableCell>
                  <TableCell>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(loan.remainingBalance)}</TableCell>
                  <TableCell>
                    {nextPayment ? (
                      <>
                        {new Date(nextPayment.dueDate).toLocaleDateString()}
                        <br />
                        <span className="text-sm text-muted-foreground">
                          {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(nextPayment.amount)}
                        </span>
                      </>
                    ) : (
                      "No pending payments"
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      onClick={() => handlePayment(loan.id, nextPayment?.amount || 0)}
                      disabled={!nextPayment || loading}
                    >
                      Make Payment
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

