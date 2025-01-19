'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Book, Video, Headphones } from 'lucide-react'

export function FinancialEducation() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const resources = [
    { icon: Book, title: "Articles & Guides", description: "In-depth articles and step-by-step guides on various financial topics." },
    { icon: Video, title: "Video Tutorials", description: "Visual lessons on budgeting, investing, and more." },
    { icon: Headphones, title: "Podcasts", description: "Listen to expert discussions on financial strategies and market trends." },
  ]

  return (
    <section className="w-full py-20 md:py-32 bg-gray-50 dark:bg-gray-900">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Financial Education Center
        </motion.h2>
        <motion.p 
          {...fadeInUp}
          className="text-gray-600 dark:text-gray-300 text-center mb-12 max-w-2xl mx-auto"
        >
          Empower yourself with knowledge. Our Financial Education Center provides resources to help you make informed decisions about your money.
        </motion.p>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-8 md:grid-cols-3"
        >
          {resources.map((resource, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <Card className="h-full">
                <CardHeader>
                  <resource.icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>{resource.title}</CardTitle>
                  <CardDescription>{resource.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300">
                    <li>Beginner-friendly content</li>
                    <li>Expert insights</li>
                    <li>Practical tips and strategies</li>
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

