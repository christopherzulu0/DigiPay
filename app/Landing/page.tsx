'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Features } from './components/Features'
import { LoanCategories } from './components/LoanCategories'
import { SavingGoals } from './components/SavingGoals'
import { FinancialEducation } from './components/FinancialEducation'
import { CreditRatingSystem } from './components/CreditRatingSystem'
import { Testimonials } from './components/Testimonials'
import { FAQ } from './components/FAQ'
import { CommunityJoin } from './components/CommunityJoin'
import { Footer } from './components/Footer'
import { Dashboard } from './components/Dashboard'

export default function LandingPage() {
  // This would be determined by your authentication system
  const isLoggedIn = false

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />
      <main className="flex-1">
        {isLoggedIn ? (
          <Dashboard />
        ) : (
          <>
            <Hero />
            <Features />
            <LoanCategories />
            <SavingGoals />
            <FinancialEducation />
            <CreditRatingSystem />
            <Testimonials />
            <FAQ />
            <CommunityJoin />
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

