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
    <Card className="w-full mt-4 sm:mt-7 overflow-hidden">
      <CardHeader className="p-3 sm:p-4">
        <CardTitle className="text-base sm:text-lg truncate">Financial Goals</CardTitle>
        <CardDescription className="text-xs sm:text-sm">Track your progress towards your goals</CardDescription>
      </CardHeader>
      <CardContent className="p-3 sm:p-4">
        <div className="space-y-2 sm:space-y-3">
          {mockGoals.map((goal) => (
            <div key={goal.id} className="w-full">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-1 sm:mb-2 space-y-1 sm:space-y-0">
                <span className="text-xs sm:text-sm font-medium truncate">{goal.category}</span>
                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">
                  ZMW {goal.progress.toLocaleString()} / ZMW {goal.targetAmount.toLocaleString()}
                </span>
              </div>
              <Progress value={(goal.progress / goal.targetAmount) * 100} className="h-1.5 sm:h-2" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

