"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface ContributionData {
  month: string
  target: number
  actual: number
}

export function ContributionTrends() {
  const [data, setData] = useState<ContributionData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchContributionData() {
      try {
        setLoading(true)
        // Get date range for last 6 months
        const endDate = new Date()
        const startDate = new Date()
        startDate.setMonth(startDate.getMonth() - 6)

        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        })

        // Update the API endpoint
        const response = await fetch(`/api/cooperative/contributions/trends?${params}`)
        
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to fetch contribution data')
        }

        const contributionData = await response.json()
        
        if (!Array.isArray(contributionData)) {
          throw new Error('Invalid data format received')
        }
        
        setData(contributionData)
      } catch (err) {
        console.error('Error fetching contribution data:', err)
        setError(err instanceof Error ? err.message : 'Failed to load contribution data')
      } finally {
        setLoading(false)
      }
    }

    fetchContributionData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Contribution Trends</CardTitle>
          <CardDescription>Loading contribution data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            Loading...
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Contribution Trends</CardTitle>
          <CardDescription>Error loading data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-red-500">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contribution Trends</CardTitle>
        <CardDescription>Target vs Actual monthly contributions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {data.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              No contribution data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis 
                  tickFormatter={(value) => `ZMK ${value}`}
                />
                <Tooltip 
                  formatter={(value: number) => [`ZMK ${value}`, '']}
                />
                <Legend />
                <Bar 
                  dataKey="target" 
                  fill="#8884d8" 
                  name="Target" 
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="actual" 
                  fill="#82ca9d" 
                  name="Actual" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

