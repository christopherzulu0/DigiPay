import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'




export default function Goals() {
    const [mockGoals,setMockGoals]= useState([])

    useEffect(() => {
        const fetchTransactions = async () => {
          try {
            const response = await fetch('/api/contribution-goals')
            const data = await response.json()
            if (response.ok) {
                setMockGoals(data)
            }
            console.table("LOan Data:",data)
          } catch (error) {
            console.error('Error fetching loan applications:', error)
          }
        }
    
        fetchTransactions()
      }, [])

  return (
   <>
   <Card>
          <CardHeader>
            <CardTitle>Financial Goals</CardTitle>
            <CardDescription>Track your progress towards your goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockGoals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{goal.category}</span>
                    <span className="text-sm font-medium">ZMW {goal.progress} / ZMW {goal.targetAmount}</span>
                  </div>
                  <Progress value={(goal.progress / goal.targetAmount) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
   </>
  )
}
