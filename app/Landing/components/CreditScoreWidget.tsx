'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CreditScoreWidget() {
  // This would be fetched from your API in a real application
  const creditScore = {
    score: 720,
    status: "Good",
    lastUpdated: "2023-04-15"
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Credit Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="text-5xl font-bold mb-2 text-primary">{creditScore.score}</div>
            <div className="text-xl font-semibold mb-2">{creditScore.status}</div>
            <div className="text-sm text-gray-500">Last updated: {creditScore.lastUpdated}</div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

