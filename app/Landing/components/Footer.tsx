'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { PiggyBank, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Image from 'next/image'

export function Footer() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  return (
    <footer className="w-full py-12 bg-gray-100 dark:bg-gray-800">
      <div className="container px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <motion.div {...fadeInUp} className="space-y-4">
            <div className="flex items-center space-x-2">
            <Image
          src="/logo.jpg"
          width={55}
          height={55}
          className='mt-53'
          alt="DigiPay Logo"
          />
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">DigiPay</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Empowering your financial future, one smart decision at a time.</p>
          </motion.div>
          <motion.div {...fadeInUp} className="space-y-4">
            <h4 className="text-lg font-semibold">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Home</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">About Us</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Services</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Contact</a></li>
            </ul>
          </motion.div>
          <motion.div {...fadeInUp} className="space-y-4">
            <h4 className="text-lg font-semibold">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Privacy Policy</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Terms of Service</a></li>
              <li><a href="#" className="text-gray-600 hover:text-primary dark:text-gray-300">Cookie Policy</a></li>
            </ul>
          </motion.div>
          <motion.div {...fadeInUp} className="space-y-4">
            <h4 className="text-lg font-semibold">Newsletter</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Stay updated with our latest news and offers.</p>
            <div className="flex space-x-2">
              <Input type="email" placeholder="Enter your email" className="w-full" />
              <Button type="submit">Subscribe</Button>
            </div>
          </motion.div>
        </div>
        <motion.div {...fadeInUp} className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">© 2025 DigiPay. All rights reserved.</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className="text-gray-600 hover:text-primary dark:text-gray-400"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-gray-600 hover:text-primary dark:text-gray-400"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-gray-600 hover:text-primary dark:text-gray-400"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-gray-600 hover:text-primary dark:text-gray-400"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}

