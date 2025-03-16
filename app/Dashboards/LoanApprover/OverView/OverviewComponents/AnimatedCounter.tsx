'use client'

import { useEffect, useRef } from 'react'
import { useInView, useSpring, motion } from 'framer-motion'

interface AnimatedCounterProps {
  value: number
  prefix?: string
  duration?: number
}

export function AnimatedCounter({ value, prefix = "", duration = 1 }: AnimatedCounterProps) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  
  const spring = useSpring(0, {
    duration,
    bounce: 0.25
  })

  useEffect(() => {
    if (inView) {
      spring.set(value)
    }
  }, [spring, value, inView])

  return (
    <motion.span ref={ref} className="tabular-nums">
      {prefix}
      {spring.get().toFixed(0)}
    </motion.span>
  )
}

