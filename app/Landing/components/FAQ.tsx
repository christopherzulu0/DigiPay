'use client'

import React from 'react'
import { motion } from 'framer-motion'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export function FAQ() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const faqs = [
    { 
      question: "How do I start saving with SaveLend?", 
      answer: "Getting started is easy! Simply sign up for an account, set your savings goals, and start making deposits. Our app will guide you through the process step-by-step." 
    },
    { 
      question: "What types of loans do you offer?", 
      answer: "We offer a variety of loans including personal loans, business loans, and investment loans. Each type is tailored to meet different financial needs and goals." 
    },
    { 
      question: "How is my credit score calculated?", 
      answer: "Your credit score is calculated based on your financial history, including your payment history, credit utilization, length of credit history, and types of credit accounts." 
    },
    { 
      question: "Is my data secure with SaveLend?", 
      answer: "We use state-of-the-art encryption and security measures to protect your personal and financial information. Your privacy and security are our top priorities." 
    },
    { 
      question: "Can I access my savings anytime?", 
      answer: "Yes, you can access your savings at any time. However, we encourage maintaining your savings to reach your financial goals and earn maximum interest." 
    },
    { 
      question: "How quickly can I get a loan approved?", 
      answer: "Loan approval times vary, but we strive to process applications as quickly as possible. Many of our customers receive approval within 24-48 hours." 
    }
  ]

  return (
    <section id="faq" className="w-full py-20 md:py-32 bg-white dark:bg-gray-800">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          Frequently Asked Questions
        </motion.h2>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <AccordionItem value={`item-${index}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  )
}

