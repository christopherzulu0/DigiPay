'use client'

import React, { useState, useEffect } from 'react'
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
import { useRouter } from "next/navigation"
import { toast } from "sonner"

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

interface CooperativeLoanSettings {
  cooperativeId: number
  cooperativeName: string
  loanInterestRate: number
  minContribution: number
  monthlyContribution: number
}

interface LoanApplication {
  id: number
  amount: number
  remainingBalance: number
  status: string
  PaymentStatus: string
}

function Loan() {
  const { user } = useUser()
  const queryClient = useQueryClient()
  const { data: availableLoans, isLoading: isLoadingLoans, error: loansError } = useAvailableLoans()
  const [selectedLoan, setSelectedLoan] = useState<number | null>(null)
  const [loanAmount, setLoanAmount] = useState(10000)
  const [purpose, setPurpose] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loanSettings, setLoanSettings] = useState<CooperativeLoanSettings | null>(null)
  const [loanDuration, setLoanDuration] = useState(30)
  const [totalContributions, setTotalContributions] = useState(0)
  const [existingLoans, setExistingLoans] = useState<LoanApplication[]>([])
  const router = useRouter()

  // Add query to fetch total contributions
  const { data: contributionsData } = useQuery<Contribution[]>({
    queryKey: ['contributions'],
    queryFn: async () => {
      const response = await axios.get('/api/payments/member-contribution')
      return response.data
    }
  })

  // Add query to fetch existing loan applications
  const { data: loansData } = useQuery<LoanApplication[]>({
    queryKey: ['userLoanApplications'],
    queryFn: async () => {
      const response = await axios.get('/api/loan-applications')
      return response.data
    }
  })

  useEffect(() => {
    if (contributionsData) {
      const total = contributionsData
        .filter((contrib: Contribution) => contrib.status === 'Approved')
        .reduce((sum: number, contrib: Contribution) => sum + contrib.amount, 0)
      setTotalContributions(total)
    }
  }, [contributionsData])

  useEffect(() => {
    if (loansData) {
      setExistingLoans(loansData)
    }
  }, [loansData])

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
      setPurpose('')
      setAgreeTerms(false)
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['availableLoans'] })
    },
    onError: (error: Error) => {
      setError(error.message)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loanSettings) {
      toast.error("Loan settings not loaded. Please try again later.")
      return
    }

    if (!selectedLoan) {
      toast.error("Please select a loan type")
      return
    }

    if (!purpose) {
      toast.error("Please select a loan purpose")
      return
    }

    const selectedLoanDetails = availableLoans?.find(loan => loan.id === selectedLoan)
    if (!selectedLoanDetails) {
      toast.error("Invalid loan type selected")
      return
    }

    // Check for any loan application with remaining balance greater than 0
    const existingLoan = existingLoans.find(loan => loan.remainingBalance > 0)
    if (existingLoan) {
      toast.error(`You have an existing loan with remaining balance of K${existingLoan.remainingBalance.toFixed(2)}. Please clear it before applying for a new loan.`)
      return
    }

    // Check if loan amount exceeds total contributions
    if (loanAmount > totalContributions) {
      toast.error(`Loan amount cannot exceed your total contributions of K${totalContributions.toFixed(2)}`)
      return
    }

    // Check if loan amount exceeds the maximum allowed for the selected loan type
    if (loanAmount > selectedLoanDetails.amount) {
      toast.error(`Maximum loan amount for this type is K${selectedLoanDetails.amount}`)
      return
    }

    // Check if loan amount is less than minimum contribution
    if (loanAmount < loanSettings.minContribution) {
      toast.error(`Minimum loan amount is K${loanSettings.minContribution}`)
      return
    }

    setLoading(true)
    try {
      const response = await fetch("/api/loans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
      loanId: selectedLoan,
          amount: parseFloat(loanAmount.toString()),
      purpose,
          cooperativeId: loanSettings.cooperativeId,
          interestRate: loanSettings.loanInterestRate,
          duration: loanDuration
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to apply for loan")
      }

      toast.success("Loan application submitted successfully!")
      router.push("/Dashboards/Member/Loans")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to apply for loan")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const fetchLoanSettings = async () => {
      try {
        const response = await fetch("/api/cooperative/loan-settings")
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || "Failed to fetch loan settings")
        }
        const data = await response.json()
        setLoanSettings(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch loan settings")
        toast.error("Failed to load loan settings. Please try again later.")
      }
    }

    fetchLoanSettings()
  }, [])

  if (isLoadingLoans) {
    return<SkeletonLoader/>
  }

  if (loansError) {
    return <div>Error loading available loans: {loansError.message}</div>
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-red-500">{error}</div>
      </div>
    )
  }

  if (!loanSettings) {
    return (
      <div className="p-4">
        <div>Loading loan settings...</div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Apply for a Loan</h1>
      <p className="text-sm text-gray-500 mb-4">
        Cooperative: {loanSettings?.cooperativeName}
      </p>
      <p className="text-sm text-gray-500 mb-4">
        Interest Rate: {loanSettings?.loanInterestRate}%
      </p>
      <p className="text-sm text-gray-500 mb-4">
        Your Total Contributions: K{totalContributions.toFixed(2)}
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
                  <Label htmlFor="loan-type">Loan Type</Label>
                  <Select
                      value={selectedLoan?.toString() || ''}
                      onValueChange={(value) => setSelectedLoan(parseInt(value))}
                  >
            <SelectTrigger>
                      <SelectValue placeholder="Select loan type" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableLoans?.map((loan) => (
                          <SelectItem key={loan.id} value={loan.id.toString()}>
                  {loan.name} - Up to K{loan.amount}
                          </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
        <div>
          <Label htmlFor="amount">Loan Amount</Label>
                    <Input
            id="amount"
                        type="number"
            value={loanAmount.toString()}
                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                    required
            min={loanSettings?.minContribution || 0}
            max={totalContributions}
            step="0.01"
          />
          <p className="text-sm text-gray-500 mt-1">
            Minimum amount: K{loanSettings?.minContribution || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Maximum amount based on your contributions: K{totalContributions.toFixed(2)}
          </p>
              </div>
        <div>
          <Label htmlFor="loan-duration">Loan Duration (Days)</Label>
          <Select value={loanDuration.toString()} onValueChange={(value) => setLoanDuration(Number(value))}>
            <SelectTrigger>
              <SelectValue placeholder="Select loan duration" />
                  </SelectTrigger>
                  <SelectContent>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="14">14 Days</SelectItem>
              <SelectItem value="21">21 Days</SelectItem>
              <SelectItem value="30">30 Days</SelectItem>
              <SelectItem value="60">60 Days</SelectItem>
              <SelectItem value="90">90 Days</SelectItem>
              <SelectItem value="120">120 Days</SelectItem>
              <SelectItem value="180">180 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
        <div>
          <Label htmlFor="purpose">Loan Purpose</Label>
          <Select value={purpose} onValueChange={setPurpose} required>
            <SelectTrigger>
              <SelectValue placeholder="Select purpose" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="business">Business</SelectItem>
              <SelectItem value="education">Education</SelectItem>
              <SelectItem value="emergency">Emergency</SelectItem>
              <SelectItem value="home">Home Improvement</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
              </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Apply for Loan"}
        </Button>
            </form>
    </div>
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