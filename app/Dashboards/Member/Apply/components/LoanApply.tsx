'use client'

import React, { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider, useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { TabsContent } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { AlertCircle, HelpCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useAvailableLoans } from '@/hooks/useAvailableLoans'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import axios from 'axios'

interface LoanApplicationData {
  loanId: number
  loanType: string
  amount: number
  duration: number
  purpose: string
}

interface Contribution {
  amount: number
  status: string
}

function Loan() {
  const { user } = useUser()
  const queryClient = useQueryClient()
  const { data: availableLoans, isLoading: isLoadingLoans, error: loansError } = useAvailableLoans()
  const [selectedLoan, setSelectedLoan] = useState<number | null>(null)
  const [loanAmount, setLoanAmount] = useState(10000)
  const [loanTerm, setLoanTerm] = useState(12)
  const [purpose, setPurpose] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Add query to fetch total contributions
  const { data: contributionsData } = useQuery<Contribution[]>({
    queryKey: ['contributions'],
    queryFn: async () => {
      const response = await axios.get('/api/contributions')
      return response.data
    }
  })

  const totalContributions = contributionsData
    ? contributionsData
        .filter((contrib: Contribution) => contrib.status === 'Approved')
        .reduce((sum: number, contrib: Contribution) => sum + contrib.amount, 0)
    : 0

  const submitLoanApplication = async (loanData: LoanApplicationData) => {
    const response = await fetch('/api/loans', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loanData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to submit loan application')
    }

    return response.json()
  }

  const mutation = useMutation({
    mutationFn: submitLoanApplication,
    onSuccess: () => {
      setSuccess(true)
      // Reset form
      setSelectedLoan(null)
      setLoanAmount(10000)
      setLoanTerm(12)
      setPurpose('')
      setAgreeTerms(false)
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['availableLoans'] })
    },
    onError: (error: Error) => {
      setError(error.message)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!user) {
      setError('You must be logged in to apply for a loan')
      return
    }

    if (!selectedLoan) {
      setError('Please select a loan type')
      return
    }

    const selectedLoanDetails = availableLoans?.find(loan => loan.id === selectedLoan)
    if (!selectedLoanDetails) {
      setError('Invalid loan type selected')
      return
    }

    if (loanAmount > selectedLoanDetails.amount) {
      setError(`Maximum loan amount for this type is K${selectedLoanDetails.amount}`)
      return
    }

    // Add validation for loan amount against contributions
    if (loanAmount > totalContributions) {
      setError(`Loan amount cannot exceed your total contributions of K${totalContributions.toFixed(2)}`)
      return
    }

    const loanData: LoanApplicationData = {
      loanId: selectedLoan,
      loanType: selectedLoanDetails.name,
      amount: Number(loanAmount),
      duration: Number(loanTerm),
      purpose,
    }

    mutation.mutate(loanData)
  }

  if (isLoadingLoans) {
    return<SkeletonLoader/>
  }

  if (loansError) {
    return <div>Error loading available loans: {loansError.message}</div>
  }

  return (
      
        <>
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight mb-5">Apply for a New Loan</h2>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Need help? Contact our support team.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Loan Application</CardTitle>
            <CardDescription>
              Fill out the form below to apply for a new loan. We'll review your application and get back to you within 2 business days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="loan-type">Loan Type</Label>
                  <Select
                      value={selectedLoan?.toString() || ''}
                      onValueChange={(value) => setSelectedLoan(parseInt(value))}
                  >
                    <SelectTrigger id="loan-type">
                      <SelectValue placeholder="Select loan type" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableLoans?.map((loan) => (
                          <SelectItem key={loan.id} value={loan.id.toString()}>
                            {loan.name} - Up to K{loan.amount} ({loan.percentage}% APR)
                          </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="loan-amount">Loan Amount</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                        id="loan-amount"
                        type="number"
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                        className="w-full"
                    />
                    <span className="text-sm text-muted-foreground">ZMK</span>
                  </div>
                  <Slider
                      value={[loanAmount]}
                      onValueChange={(value) => setLoanAmount(value[0])}
                      max={100000}
                      step={1000}
                      className="mt-2"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan-purpose">Loan Purpose</Label>
                <Textarea
                    id="loan-purpose"
                    placeholder="Briefly describe the purpose of your loan"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="loan-term">Loan Term (months)</Label>
                <Select value={loanTerm.toString()} onValueChange={(value) => setLoanTerm(Number(value))}>
                  <SelectTrigger id="loan-term">
                    <SelectValue placeholder="Select loan term" />
                  </SelectTrigger>
                  <SelectContent>
                    {[12, 24, 36, 48, 60].map((term) => (
                        <SelectItem key={term} value={term.toString()}>
                          {term} months
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
              )}

              {success && (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>
                      Your loan application has been submitted successfully.
                    </AlertDescription>
                  </Alert>
              )}

              <div className="flex items-center space-x-2">
                <Switch
                    id="agree-terms"
                    checked={agreeTerms}
                    onCheckedChange={setAgreeTerms}
                />
                <Label htmlFor="agree-terms">
                  I agree to the terms and conditions
                </Label>
              </div>
            </form>
          </CardContent>
          <CardFooter>
            <Button
                className="w-full"
                type="submit"
                disabled={!agreeTerms || mutation.isPending}
                onClick={handleSubmit}
            >
              {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
              ) : (
                  'Submit Application'
              )}
            </Button>
          </CardFooter>
        </Card>
        <Alert className='mt-3 mb-10'>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Important</AlertTitle>
          <AlertDescription>
            Please ensure all information provided is accurate. Submitting false information may result in your application being rejected.
          </AlertDescription>
        </Alert>
        </>
      
  )
}

export default function LoanApply() {
  const queryClient = new QueryClient()
  return (
      <QueryClientProvider client={queryClient}>
        <Loan />
      </QueryClientProvider>
  )
}