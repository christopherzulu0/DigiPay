'use client'

import React, { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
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
import { AlertCircle, HelpCircle, Upload, CheckCircle2, Loader2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface LoanApplicationData {
  userId: string
  loanType: string
  amount: number
  duration: number
  purpose: string
  status?: string
}

interface LoanType {
  id: number
  name: string
  amount: number
  duration: number
  percentage: number
}

export default function LoanApply() {
  const { data: session } = useSession()
  const [availableLoans, setAvailableLoans] = useState<LoanType[]>([])
  const [selectedLoan, setSelectedLoan] = useState<number | null>(null)
  const [loanType, setLoanType] = useState('')
  const [loanAmount, setLoanAmount] = useState(10000)
  const [loanTerm, setLoanTerm] = useState(12)
  const [purpose, setPurpose] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Fetch available loans
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await fetch('/api/loans/types')
        const data = await response.json()
        if (response.ok) {
          setAvailableLoans(data)
        }
      } catch (error) {
        console.error('Error fetching loans:', error)
      }
    }

    fetchLoans()
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setIsSubmitting(true)

    try {
      if (!session?.user?.id) {
        throw new Error('You must be logged in to apply for a loan')
      }

      if (!selectedLoan) {
        throw new Error('Please select a loan type')
      }

      // Find the selected loan details
      const selectedLoanDetails = availableLoans.find(loan => loan.id === selectedLoan);
      if (!selectedLoanDetails) {
        throw new Error('Invalid loan type selected');
      }

      // Validate loan amount against the maximum allowed
      if (loanAmount > selectedLoanDetails.amount) {
        throw new Error(`Maximum loan amount for this type is K${selectedLoanDetails.amount}`);
      }

      const loanData = {
        loanId: selectedLoan,
        loanType: selectedLoanDetails.name, // Use the actual loan name
        amount: Number(loanAmount), // Ensure amount is a number
        duration: Number(loanTerm), // Ensure duration is a number
        purpose,
      }

      console.log('Submitting loan application:', loanData);

      const response = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loanData),
      })

      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to submit loan application')
      }

      setSuccess(true)
      // Reset form
      setSelectedLoan(null)
      setLoanType('')
      setLoanAmount(10000)
      setLoanTerm(12)
      setPurpose('')
      setAgreeTerms(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <TabsContent value="apply" className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Apply for a New Loan</h2>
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
                    {availableLoans.map((loan) => (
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
            disabled={!agreeTerms || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? (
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
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Important</AlertTitle>
        <AlertDescription>
          Please ensure all information provided is accurate. Submitting false information may result in your application being rejected.
        </AlertDescription>
      </Alert>
    </TabsContent>
  )
}