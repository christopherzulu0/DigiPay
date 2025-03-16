'use client'

import { useState, useMemo } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserPlus, Users, Search } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { MembersTable } from "@/components/members-table"

interface Member {
  id: string
  memberId: string
  firstName: string
  lastName: string
  email: string
  role: string
  joinedDate: string
  status: "APPROVED" | "REJECTED" | "PENDING"
  kycStatus: "APPROVED" | "REJECTED" | "PENDING"
  contributions: number
  loans: number
}

export default function MembersPage() {
  const [searchTerm, setSearchTerm] = useState("")

  const { data: members = [], isLoading } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/members-list')
      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }
      return response.json()
    }
  })

  const stats = useMemo(() => {
    const totalMembers = members.length
    const activeMembers = members.filter(member => member.status === "APPROVED").length
    const pendingMembers = members.filter(member => member.status === "PENDING").length
    
    const lastMonthDate = new Date()
    lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)
    
    const newMembersLastMonth = members.filter(member => {
      const joinDate = new Date(member.joinedDate)
      return joinDate >= lastMonthDate
    }).length

    const activePercentage = totalMembers > 0 
      ? Math.round((activeMembers / totalMembers) * 100) 
      : 0

    return {
      totalMembers,
      activeMembers,
      pendingMembers,
      newMembersLastMonth,
      activePercentage
    }
  }, [members])

  return (
    <div className="container py-6 space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Group Members</h1>
          <p className="text-muted-foreground mt-1">
            Manage and view members of your cooperative group
          </p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.newMembersLastMonth} from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeMembers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activePercentage}% of total members
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Users className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingMembers}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting approval
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Members Table with Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Members</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <MembersTable filter="all" searchTerm={searchTerm} />
        </TabsContent>
        <TabsContent value="active">
          <MembersTable filter="active" searchTerm={searchTerm} />
        </TabsContent>
        <TabsContent value="pending">
          <MembersTable filter="pending" searchTerm={searchTerm} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

