'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface LoanApplication {
  id: number
  user: {
    firstName: string
    lastName: string
    email: string
  }
  loan: {
    name: string
  }
  amount: number
  amountApproved: number | null
  status: string
  applicationDate: string
}

interface Disbursement {
  id: number
  disbursementId: string
  amount: number
  status: string
  recipientNumber: string
  disbursementDate: string
  completedAt: string | null
  loanApplication: LoanApplication
}

export function LoanDisbursement() {
  const { toast } = useToast()
  const [disbursements, setDisbursements] = useState<Disbursement[]>([])
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null)
  const [recipientNumber, setRecipientNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [approvedLoans, setApprovedLoans] = useState<LoanApplication[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoadingDisbursements, setIsLoadingDisbursements] = useState(false)

  // Fetch approved loans
  useEffect(() => {
    const fetchApprovedLoans = async () => {
      try {
        const response = await fetch('/api/loans?status=APPROVED')
        if (!response.ok) {
          throw new Error('Failed to fetch approved loans')
        }
        const data = await response.json()
        setApprovedLoans(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Error fetching approved loans:', error)
        setError('Failed to fetch approved loans')
        setApprovedLoans([])
      }
    }

    fetchApprovedLoans()
  }, [])

  // Fetch disbursements
  useEffect(() => {
    const fetchDisbursements = async () => {
      setIsLoadingDisbursements(true)
      try {
        const response = await fetch('/api/loans/disbursement')
        if (!response.ok) {
          throw new Error('Failed to fetch disbursements')
        }
        const data = await response.json()
        // Ensure we're setting an array of disbursements
        setDisbursements(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Error fetching disbursements:', error)
        setError('Failed to fetch disbursements')
        setDisbursements([]) // Reset to empty array on error
      } finally {
        setIsLoadingDisbursements(false)
      }
    }

    fetchDisbursements()
  }, [])

  const handleDisbursement = async () => {
    if (!selectedLoan || !recipientNumber) {
      toast({
        title: "Error",
        description: "Please select a loan and enter recipient number",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/loans/disbursement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanApplicationId: selectedLoan.id,
          recipientNumber
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initiate disbursement')
      }

      toast({
        title: "Success",
        description: "Loan disbursement initiated successfully",
      })

      // Reset form and refresh disbursements
      setSelectedLoan(null)
      setRecipientNumber("")
      setDisbursements([data.disbursement, ...disbursements])

    } catch (error) {
      console.error('Disbursement error:', error)
      setError(error instanceof Error ? error.message : 'Failed to process disbursement')
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to process disbursement',
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS':
        return <Badge className="bg-green-500">Success</Badge>
      case 'FAILED':
        return <Badge className="bg-red-500">Failed</Badge>
      case 'PENDING':
        return <Badge className="bg-yellow-500">Pending</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Loan Disbursement</CardTitle>
          <CardDescription>
            Process loan disbursements to approved applicants
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Approved Loan</Label>
              <select
                className="w-full p-2 border rounded-md"
                value={selectedLoan?.id || ""}
                onChange={(e) => {
                  const loan = approvedLoans.find(l => l.id === parseInt(e.target.value))
                  setSelectedLoan(loan || null)
                }}
                disabled={isLoading}
              >
                <option value="">Select a loan</option>
                {approvedLoans.map((loan) => (
                  <option key={loan.id} value={loan.id}>
                    {loan.user.firstName} {loan.user.lastName} - {loan.loan.name} (ZMW {loan.amountApproved || loan.amount})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Recipient Mobile Number</Label>
              <Input
                type="text"
                placeholder="260XXXXXXXXX"
                value={recipientNumber}
                onChange={(e) => setRecipientNumber(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <Button
              onClick={handleDisbursement}
              disabled={isLoading || !selectedLoan || !recipientNumber}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Process Disbursement'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Disbursements</CardTitle>
          <CardDescription>
            View and track loan disbursements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Completed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingDisbursements ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                    Loading disbursements...
                  </TableCell>
                </TableRow>
              ) : disbursements && disbursements.length > 0 ? (
                disbursements.map((disbursement) => (
                  <TableRow key={disbursement.id}>
                    <TableCell>{disbursement.disbursementId}</TableCell>
                    <TableCell>
                      {disbursement.loanApplication.user.firstName} {disbursement.loanApplication.user.lastName}
                      <br />
                      <span className="text-sm text-muted-foreground">
                        {disbursement.recipientNumber}
                      </span>
                    </TableCell>
                    <TableCell>ZMW {disbursement.amount}</TableCell>
                    <TableCell>{getStatusBadge(disbursement.status)}</TableCell>
                    <TableCell>
                      {format(new Date(disbursement.disbursementDate), 'PPp')}
                    </TableCell>
                    <TableCell>
                      {disbursement.completedAt 
                        ? format(new Date(disbursement.completedAt), 'PPp')
                        : '-'
                      }
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    No disbursements found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
} 