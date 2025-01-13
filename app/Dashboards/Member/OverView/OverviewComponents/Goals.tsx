'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

export default function Goals() {
  const [mockGoals, setMockGoals] = useState([])

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const response = await fetch('/api/contribution-goals')
        const data = await response.json()
        if (response.ok) {
          setMockGoals(data)
        }
      } catch (error) {
        console.error('Error fetching goals:', error)
      }
    }

    fetchGoals()
  }, [])

  return (
    <Card className="w-full mt-6">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Financial Goals</CardTitle>
        <CardDescription className="text-sm md:text-base">Track your progress towards your goals</CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6">
        <div className="space-y-4">
          {mockGoals.map((goal) => (
            <div key={goal.id}>
              <div className="flex justify-between mb-1">
                <span className="text-xs md:text-sm font-medium">{goal.category}</span>
                <span className="text-xs md:text-sm font-medium">ZMW {goal.progress} / ZMW {goal.targetAmount}</span>
              </div>
              <Progress value={(goal.progress / goal.targetAmount) * 100} className="h-2 md:h-3" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

