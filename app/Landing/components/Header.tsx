'use client'

import React, { useState, useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { PiggyBank, Menu, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()
  const controls = useAnimation()

  useEffect(() => {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        controls.start({ opacity: 1, y: 0 })
      } else {
        controls.start({ opacity: 0, y: -10 })
      }
    })
  }, [controls])

  const navItems = ["Features", "Loans", "Savings", "Testimonials", "FAQ"]

  const handleGetStarted = () => {
    router.push('/sign-in')
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={controls}
        className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-md"
      />
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center justify-center space-x-2 z-10">
          <Image
          src="/logo.jpg"
          width={55}
          height={55}
          className='mt-53'
          alt="DigiPay Logo"
          />
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">DigiPay</span>
        </Link>
        <nav className="hidden md:flex space-x-8 z-10">
          {navItems.map((item) => (
            <motion.a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors relative group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {item}
              <motion.span
                className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"
                initial={false}
                animate={{ width: 0 }}
                whileHover={{ width: "100%" }}
              />
            </motion.a>
          ))}
        </nav>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="z-10"
        >
          <Button  onClick={handleGetStarted} className="hidden md:inline-flex bg-primary text-white hover:bg-primary/90">Login/Signup</Button>
        </motion.div>
        <button className="md:hidden z-10" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden absolute top-16 left-0 right-0 bg-white dark:bg-gray-800 shadow-lg z-30"
        >
          <nav className="flex flex-col p-4 space-y-4">
            {navItems.map((item) => (
              <a key={item} className="text-sm font-medium hover:text-primary transition-colors" href={`#${item.toLowerCase()}`}>{item}</a>
            ))}
            <Button 
             onClick={handleGetStarted}
            className="w-full bg-primary text-white hover:bg-primary/90">Login/Signup</Button>
          </nav>
        </motion.div>
      )}
    </header>
  )
}

