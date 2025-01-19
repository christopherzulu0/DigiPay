'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { PiggyBank, CreditCard, Shield, TrendingUp, Users, Percent } from 'lucide-react'

export function Features() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const features = [
    { icon: PiggyBank, title: "Smart Savings", description: "Set goals, track progress, and grow your savings with our intelligent tools." },
    { icon: CreditCard, title: "Easy Loans", description: "Apply for loans with competitive rates and flexible repayment options." },
    { icon: Shield, title: "Secure KYC", description: "Your data is protected with our advanced security measures and KYC process." },
    { icon: TrendingUp, title: "Financial Insights", description: "Get personalized insights and recommendations to improve your financial health." },
    { icon: Users, title: "Community Support", description: "Join our community of savers and borrowers for tips and encouragement." },
    { icon: Percent, title: "Competitive Rates", description: "Enjoy some of the best savings and loan rates in the market." }
  ]

  return (
    <section id="features" className="w-full py-20 md:py-32 bg-white dark:bg-gray-800">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Our Features
        </motion.h2>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="flex flex-col items-center space-y-4 text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <feature.icon className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

