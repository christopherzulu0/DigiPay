'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { PiggyBank, Target, Users } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export function SavingGoals() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const goals = [
    { icon: PiggyBank, title: "Emergency Fund", description: "Build a safety net for unexpected expenses and peace of mind.", progress: 75 },
    { icon: Target, title: "Major Purchases", description: "Save up for big-ticket items like a new car or home down payment.", progress: 40 },
    { icon: Users, title: "Retirement", description: "Plan for your future with our long-term retirement saving strategies.", progress: 60 }
  ]

  return (
    <section id="savings" className="w-full py-20 md:py-32 bg-white dark:bg-gray-800">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Saving Goals
        </motion.h2>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {goals.map((goal, index) => (
            <motion.div
              key={index}
              variants={fadeInUp}
              className="flex flex-col items-center space-y-4 text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="p-3 bg-primary/10 rounded-full">
                <goal.icon className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-bold">{goal.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{goal.description}</p>
              <div className="w-full">
                <Progress value={goal.progress} className="w-full" />
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{goal.progress}% Achieved</p>
              </div>
              <Button variant="outline" className="mt-4">Set Goal</Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

