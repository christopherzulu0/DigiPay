import React from 'react'
import { motion } from 'framer-motion'
import { ResponsiveContainer } from 'recharts'

interface AnimatedChartProps {
  children: React.ReactNode
}

export function AnimatedChart({ children }: AnimatedChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </motion.div>
  )
}

