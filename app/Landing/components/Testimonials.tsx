'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function Testimonials() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerChildren = {
    animate: { transition: { staggerChildren: 0.1 } }
  }

  const testimonials = [
    { quote: "SaveLend has transformed the way I manage my finances. The savings goals feature helped me buy my first car!", author: "Sarah J.", avatar: "/avatar1.jpg" },
    { quote: "The loan application process was smooth and quick. I got the funds I needed for my business in no time.", author: "Michael R.", avatar: "/avatar2.jpg" },
    { quote: "I love how SaveLend combines savings and lending. It's a one-stop solution for all my financial needs.", author: "Emily T.", avatar: "/avatar3.jpg" }
  ]

  return (
    <section id="testimonials" className="w-full py-20 md:py-32 bg-gray-50 dark:bg-gray-900">
      <div className="container px-4 md:px-6">
        <motion.h2 
          {...fadeInUp}
          className="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600"
        >
          What Our Users Say
        </motion.h2>
        <motion.div 
          variants={staggerChildren}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
          className="grid gap-8 md:grid-cols-3"
        >
          {testimonials.map((testimonial, index) => (
            <motion.blockquote
              key={index}
              variants={fadeInUp}
              className="flex flex-col items-center text-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <Avatar className="w-20 h-20 mb-4">
                <AvatarImage src={testimonial.avatar} alt={testimonial.author} />
                <AvatarFallback>{testimonial.author.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <p className="mb-4 text-gray-600 dark:text-gray-300 italic">"{testimonial.quote}"</p>
              <cite className="font-semibold text-primary">- {testimonial.author}</cite>
            </motion.blockquote>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

