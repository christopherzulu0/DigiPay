'use client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import React from 'react'
import { Area, Bar, ComposedChart, Legend, Line, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip } from 'recharts'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Skeleton } from '@/components/ui/skeleton'

export default function LoanPerformance() {
  // Fetch loan performance data
  const { data: performanceData, isLoading } = useQuery({
    queryKey: ['loanPerformance'],
    queryFn: async () => {
      const response = await axios.get('/api/loan-performance')
      return response.data
    }
  })

  if (isLoading) {
    return (
      <Card className="col-span-full lg:col-span-4">
        <CardHeader>
          <Skeleton className="h-6 w-[200px] mb-2" />
          <Skeleton className="h-4 w-[300px]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      <Card className="col-span-full lg:col-span-4">
        <CardHeader>
          <CardTitle>Loan Performance</CardTitle>
          <CardDescription>Monthly breakdown of on-time vs. late payments and total amount</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={performanceData}>
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <RechartsTooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="onTime" name="On-Time Payments" fill="hsl(var(--primary))" />
              <Bar yAxisId="left" dataKey="late" name="Late Payments" fill="hsl(var(--destructive))" />
              <Line yAxisId="right" type="monotone" dataKey="totalAmount" name="Total Amount" stroke="hsl(var(--secondary))" />
              <Area yAxisId="right" type="monotone" dataKey="totalAmount" name="Total Amount" fill="hsl(var(--secondary))" fillOpacity={0.2} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
