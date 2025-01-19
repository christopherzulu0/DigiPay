'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Target, Users, BarChart } from 'lucide-react'
import { Button } from "@/components/ui/button"

export function LoanCategories() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const categories = [
    { icon: Target, title: "Personal Loans", description: "Flexible loans for your personal needs, from debt consolidation to home improvements." },
    { icon: Users, title: "Business Loans", description: "Empower your business growth with our tailored business loan solutions." },
    { icon: BarChart, title: "Investment Loans", description: "Boost your investment portfolio with our competitive investment loan options." }
  ]

  return (
    <section id="loans" className="w-full py-20 md:py-32 bg-gray-50 dark:bg-gray-900">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Loan Categories
        </motion.h2>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {categories.map((category, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="flex flex-col items-center space-y-4 text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <category.icon className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold">{category.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{category.description}</p>
              <Button variant="outline" className="mt-4">Learn More</Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

