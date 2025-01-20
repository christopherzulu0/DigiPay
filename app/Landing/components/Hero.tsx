'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function Hero() {
  const router = useRouter()
  
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const handleGetStarted = () => {
    router.push('/sign-in')
  }

  return (
    <section className="relative w-full py-20 md:py-32 lg:py-48 overflow-hidden">
      <motion.div 
        className="absolute inset-0 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 opacity-30" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      </motion.div>
      <div className="container relative z-10 px-4 md:px-6">
        <div className="flex flex-col items-center space-y-8 text-center">
          <motion.div {...fadeInUp} className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">Save Smart,</span>
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-primary">Borrow Easy</span>
            </h1>
            <p className="mx-auto max-w-[700px] text-gray-600 md:text-xl dark:text-gray-300">
              Your all-in-one platform for savings, loans, and financial growth. Join us to secure your financial future.
            </p>
          </motion.div>
          <motion.div {...fadeInUp} className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              className="inline-flex items-center justify-center text-lg bg-primary text-white hover:bg-primary/90" 
              size="lg"
              onClick={handleGetStarted}
            >
              Login/Signup
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="outline" size="lg" className="inline-flex items-center justify-center text-lg">
              Learn More
            </Button>
          </motion.div>
        </div>
      </div>
      <motion.div
        className="absolute bottom-4 left-1/2 transform -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <ChevronDown className="h-8 w-8 text-primary" />
      </motion.div>
    </section>
  )
}

