'use client'

import React, { useState } from 'react'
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
import { AlertCircle, HelpCircle, Upload } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function LoanApply() {
  const [loanType, setLoanType] = useState('')
  const [loanAmount, setLoanAmount] = useState(10000)
  const [loanTerm, setLoanTerm] = useState(12)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [files, setFiles] = useState([])

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Here you would typically send the form data to your backend
    console.log('Form submitted', { loanType, loanAmount, loanTerm, files })
    // Reset form or show success message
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
          <CardDescription>Fill out the form below to apply for a new loan. We&apos;ll review your application and get back to you within 2 business days.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="loan-type">Loan Type</Label>
                <Select value={loanType} onValueChange={setLoanType}>
                  <SelectTrigger id="loan-type">
                    <SelectValue placeholder="Select loan type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal Loan</SelectItem>
                    <SelectItem value="business">Business Loan</SelectItem>
                    <SelectItem value="home">Home Improvement Loan</SelectItem>
                    <SelectItem value="education">Education Loan</SelectItem>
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
                  <span className="text-sm text-muted-foreground">USD</span>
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
              <Textarea id="loan-purpose" placeholder="Briefly describe the purpose of your loan" />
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
           
            <div className="flex items-center space-x-2">
              <Switch id="agree-terms" checked={agreeTerms} onCheckedChange={setAgreeTerms} />
              <Label htmlFor="agree-terms">I agree to the terms and conditions</Label>
            </div>
          </form>
        </CardContent>
        <CardFooter>
          <Button className="w-full" type="submit" disabled={!agreeTerms}>
            Submit Application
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