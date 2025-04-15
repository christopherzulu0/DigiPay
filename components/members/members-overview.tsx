"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowDownIcon, ArrowUpIcon, Ban, Clock, UserCheck, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Bar, BarChart, Line, LineChart, ResponsiveContainer } from "recharts"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"

interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  status: string
  joinedDate: string
}

export function MembersOverview() {
  const { data: members = [], isLoading } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/all-users')
      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }
      return response.json()
    }
  })

  // Calculate statistics
  const totalMembers = members.length
  const activeMembers = members.filter(member => member.status === 'APPROVED').length
  const pendingMembers = members.filter(member => member.status === 'PENDING').length
  const bannedRejectedMembers = members.filter(member => 
    member.status === 'REJECTED' || member.status === 'BANNED'
  ).length

  // Calculate member growth data for the last 6 months
  const memberGrowthData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const monthMembers = members.filter(member => {
      const memberDate = new Date(member.joinedDate)
      return memberDate.getMonth() === date.getMonth() && 
             memberDate.getFullYear() === date.getFullYear()
    }).length
    return {
      month: format(date, 'MMM'),
      members: monthMembers
    }
  }).reverse()

  // Calculate member status data
  const memberStatusData = [
    { name: "Active", value: activeMembers },
    { name: "Pending", value: pendingMembers },
    { name: "Banned/Rejected", value: bannedRejectedMembers }
  ]

  // Calculate percentage changes
  const activePercentage = totalMembers > 0 ? (activeMembers / totalMembers) * 100 : 0
  const pendingPercentage = totalMembers > 0 ? (pendingMembers / totalMembers) * 100 : 0
  const bannedRejectedPercentage = totalMembers > 0 ? (bannedRejectedMembers / totalMembers) * 100 : 0

  // Calculate growth indicators
  const thisMonth = new Date().getMonth()
  const lastMonth = thisMonth - 1
  const thisMonthMembers = members.filter(member => {
    const memberDate = new Date(member.joinedDate)
    return memberDate.getMonth() === thisMonth
  }).length
  const lastMonthMembers = members.filter(member => {
    const memberDate = new Date(member.joinedDate)
    return memberDate.getMonth() === lastMonth
  }).length

  const memberGrowth = thisMonthMembers - lastMonthMembers
  const memberGrowthPercentage = lastMonthMembers > 0 
    ? ((thisMonthMembers - lastMonthMembers) / lastMonthMembers) * 100 
    : 0

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Members</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalMembers}</div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Badge variant="outline" className="text-xs font-normal">
              {memberGrowth >= 0 ? (
                <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
              )}
              {Math.abs(memberGrowth)} this month
            </Badge>
          </div>
          <div className="mt-4 h-[60px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={memberGrowthData}
                margin={{
                  top: 5,
                  right: 10,
                  left: 10,
                  bottom: 0,
                }}
              >
                <Line type="monotone" dataKey="members" stroke="#8884d8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Members</CardTitle>
          <UserCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{activeMembers}</div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Badge variant="outline" className="text-xs font-normal">
              {memberGrowthPercentage >= 0 ? (
                <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
              ) : (
                <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
              )}
              {Math.abs(memberGrowthPercentage).toFixed(1)}% this month
            </Badge>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div>{activePercentage.toFixed(1)}% of total</div>
              <div className={memberGrowthPercentage >= 0 ? "text-green-500" : "text-red-500"}>
                {memberGrowthPercentage >= 0 ? "↑" : "↓"} {Math.abs(memberGrowthPercentage).toFixed(1)}%
              </div>
            </div>
            <div className="mt-1 h-2 w-full rounded-full bg-muted">
              <div className="h-2 rounded-full bg-green-500" style={{ width: `${activePercentage}%` }}></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{pendingMembers}</div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Badge variant="outline" className="text-xs font-normal">
              <ArrowUpIcon className="h-3 w-3 text-amber-500 mr-1" />
              {pendingMembers} this week
            </Badge>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div>{pendingPercentage.toFixed(1)}% of total</div>
              <div className="text-amber-500">↑ {pendingPercentage.toFixed(1)}%</div>
            </div>
            <div className="mt-1 h-2 w-full rounded-full bg-muted">
              <div className="h-2 rounded-full bg-amber-500" style={{ width: `${pendingPercentage}%` }}></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Banned/Rejected</CardTitle>
          <Ban className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{bannedRejectedMembers}</div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Badge variant="outline" className="text-xs font-normal">
              <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
              {bannedRejectedMembers} total
            </Badge>
          </div>
          <div className="mt-4 h-[60px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={memberStatusData}
                margin={{
                  top: 5,
                  right: 0,
                  left: 0,
                  bottom: 0,
                }}
              >
                <Bar dataKey="value" fill="#8884d8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

