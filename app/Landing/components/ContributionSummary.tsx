'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function ContributionSummary() {
  // This would be fetched from your API in a real application
  const contributions = {
    total: 5000,
    goal: 10000,
    nextPayment: {
      amount: 500,
      date: "2023-05-01"
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Contribution Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Progress to Goal</h4>
            <Progress value={(contributions.total / contributions.goal) * 100} className="h-2 mb-2" />
            <div className="flex justify-between text-sm text-gray-500">
              <span>Current: ${contributions.total}</span>
              <span>Goal: ${contributions.goal}</span>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Next Payment</h4>
            <p className="text-sm text-gray-500">Amount: ${contributions.nextPayment.amount}</p>
            <p className="text-sm text-gray-500">Date: {contributions.nextPayment.date}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

