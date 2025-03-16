"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { motion } from "framer-motion"

export function LoanCalculator() {
  const [loanAmount, setLoanAmount] = useState(5000)
  const [interestRate, setInterestRate] = useState(5)
  const [loanTerm, setLoanTerm] = useState(12)

  const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTerm)

  function calculateMonthlyPayment(principal: number, rate: number, term: number) {
    const monthlyRate = rate / 100 / 12
    const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1)
    return payment.toFixed(2)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Loan Calculator</CardTitle>
        <CardDescription>Estimate your monthly loan payments</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Loan Amount: ${loanAmount}</Label>
          <Slider
            min={1000}
            max={50000}
            step={100}
            value={[loanAmount]}
            onValueChange={(value) => setLoanAmount(value[0])}
          />
        </div>
        <div className="space-y-2">
          <Label>Interest Rate: {interestRate}%</Label>
          <Slider
            min={1}
            max={20}
            step={0.1}
            value={[interestRate]}
            onValueChange={(value) => setInterestRate(value[0])}
          />
        </div>
        <div className="space-y-2">
          <Label>Loan Term: {loanTerm} months</Label>
          <Slider min={6} max={60} step={1} value={[loanTerm]} onValueChange={(value) => setLoanTerm(value[0])} />
        </div>
        <motion.div
          className="pt-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-lg font-semibold">Estimated Monthly Payment</p>
          <p className="text-3xl font-bold text-primary">${monthlyPayment}</p>
        </motion.div>
      </CardContent>
    </Card>
  )
}

