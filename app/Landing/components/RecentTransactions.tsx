'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function RecentTransactions() {
  // This would be fetched from your API in a real application
  const transactions = [
    { id: 1, type: "CONTRIBUTION", amount: 500, date: "2023-04-28" },
    { id: 2, type: "LOAN_PAYMENT", amount: -200, date: "2023-04-25" },
    { id: 3, type: "CONTRIBUTION", amount: 500, date: "2023-04-21" },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {transactions.map((transaction) => (
              <li key={transaction.id} className="flex justify-between items-center">
                <span className={`text-sm ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {transaction.type}
                </span>
                <span className="text-sm font-semibold">
                  {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                </span>
                <span className="text-xs text-gray-500">{transaction.date}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  )
}

