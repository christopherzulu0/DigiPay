'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { UserProfile } from './UserProfile'
import { LoanOverview } from './LoanOverview'
import { ContributionSummary } from './ContributionSummary'
import { CreditScoreWidget } from './CreditScoreWidget'
import { RecentTransactions } from './RecentTransactions'

export function Dashboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-3xl font-bold mb-8 text-primary"
      >
        Financial Dashboard
      </motion.h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <UserProfile />
        <LoanOverview />
        <ContributionSummary />
        <CreditScoreWidget />
        <RecentTransactions />
      </div>
    </div>
  )
}

