"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"

interface FinancialData {
  month: string
  contributions: number
  loans: number
  repayments: number
}

export function FinancialOverview() {
  const [data, setData] = useState<FinancialData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchFinancialData() {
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

        console.log('Fetching data with params:', params.toString()) // Debug log

        const response = await fetch(`/api/cooperative/financial?${params}`)
        const contentType = response.headers.get('content-type')
        console.log('Response content type:', contentType) // Debug log
        
        if (!response.ok) {
          const errorData = await response.json()
          console.error('API Error Response:', errorData) // Debug log
          throw new Error(errorData.error || 'Failed to fetch financial data')
        }

        const financialData = await response.json()
        console.log('Received financial data:', financialData) // Debug log
        
        if (!Array.isArray(financialData)) {
          console.error('Unexpected data format:', financialData) // Debug log
          throw new Error('Invalid data format received')
        }
        
        if (!financialData.length) {
          console.log('No financial data received') // Debug log
          setData([])
          return
        }
        
        setData(financialData)
      } catch (err) {
        console.error('Error fetching financial data:', err)
        setError(err instanceof Error ? err.message : 'Failed to load financial data')
      } finally {
        setLoading(false)
      }
    }

    fetchFinancialData()
  }, [])

  // if (loading) {
  //   return (
  //     <Card>
  //       <CardHeader>
  //         <CardTitle>Financial Overview</CardTitle>
  //         <CardDescription>Loading financial data...</CardDescription>
  //       </CardHeader>
  //       <CardContent>
  //         <div className="h-[350px] flex items-center justify-center">
  //           Loading...
  //         </div>
  //       </CardContent>
  //     </Card>
  //   )
  // }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Financial Overview</CardTitle>
          <CardDescription>Error loading data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] flex items-center justify-center text-red-500">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Overview</CardTitle>
        <CardDescription>Monthly contributions, loans, and repayments</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          {data.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              No financial data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                  dataKey="month" 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `ZMK ${value}`}
                />
                <Tooltip 
                  formatter={(value: number) => [`ZMK ${value}`, '']}
                />
                <Legend />
                <Bar 
                  dataKey="contributions" 
                  fill="#8884d8" 
                  radius={[4, 4, 0, 0]} 
                  name="Contributions" 
                />
                <Bar 
                  dataKey="loans" 
                  fill="#82ca9d" 
                  radius={[4, 4, 0, 0]} 
                  name="Loans" 
                />
                <Bar 
                  dataKey="repayments" 
                  fill="#ffc658" 
                  radius={[4, 4, 0, 0]} 
                  name="Repayments" 
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

