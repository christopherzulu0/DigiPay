'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Star, BarChart, Shield } from 'lucide-react'

export function CreditRatingSystem() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const creditFactors = [
    { icon: Star, title: "Credit Score", description: "Based on your financial history" },
    { icon: BarChart, title: "Income Proof", description: "Verify your income sources" },
    { icon: Shield, title: "Contribution Score", description: "Rewards for consistent savings" }
  ]

  return (
    <section className="w-full py-20 md:py-32 bg-white dark:bg-gray-800">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Credit Rating System
        </motion.h2>
        <div className="max-w-4xl mx-auto">
          <motion.p 
            {...fadeInUp}
            className="text-gray-600 dark:text-gray-300 text-center mb-12"
          >
            Our advanced credit rating system helps you understand your financial health and improves your chances of loan approval.
          </motion.p>
          <motion.div 
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.3 }}
            className="grid gap-8 md:grid-cols-3"
          >
            {creditFactors.map((factor, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="p-3 bg-primary/10 rounded-full">
                  <factor.icon className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mt-4">{factor.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 text-center">{factor.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

