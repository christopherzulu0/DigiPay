'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function LoanOverview() {
  // This would be fetched from your API in a real application
  const loans = [
    { id: 1, name: "Personal Loan", amount: 5000, amountPaid: 2000, status: "ACTIVE" },
    { id: 2, name: "Business Loan", amount: 10000, amountPaid: 5000, status: "ACTIVE" },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Loan Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {loans.map((loan) => (
            <div key={loan.id} className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold">{loan.name}</h4>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  loan.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {loan.status}
                </span>
              </div>
              <Progress value={(loan.amountPaid / loan.amount) * 100} className="h-2 mb-2" />
              <div className="flex justify-between text-sm text-gray-500">
                <span>Paid: ${loan.amountPaid}</span>
                <span>Total: ${loan.amount}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  )
}

