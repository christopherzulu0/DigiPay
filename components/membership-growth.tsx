"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface MembershipData {
  month: string
  members: number
}

export function MembershipGrowth() {
  const [data, setData] = useState<MembershipData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMembershipData() {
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

        const response = await fetch(`/api/cooperative/members?${params}`)
        
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to fetch membership data')
        }

        const membershipData = await response.json()
        
        if (!membershipData.length) {
          setData([]) // Set empty data if no members found
          return
        }
        
        setData(membershipData)
      } catch (err) {
        console.error('Error fetching membership data:', err)
        setError(err instanceof Error ? err.message : 'Failed to load membership data')
      } finally {
        setLoading(false)
      }
    }

    fetchMembershipData()
  }, [])

  // if (loading) {
  //   return (
  //     <Card>
  //       <CardHeader>
  //         <CardTitle>Membership Growth</CardTitle>
  //         <CardDescription>Loading membership data...</CardDescription>
  //       </CardHeader>
  //       <CardContent>
  //         <div className="h-[300px] flex items-center justify-center">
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
          <CardTitle>Membership Growth</CardTitle>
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
        <CardTitle>Membership Growth</CardTitle>
        <CardDescription>Monthly increase in cooperative members</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {data.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              No membership data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="members" 
                  stroke="#8884d8" 
                  activeDot={{ r: 8 }} 
                  name="Members"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

