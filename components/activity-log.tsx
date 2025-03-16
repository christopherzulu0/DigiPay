"use client"

import { useQuery } from "@tanstack/react-query"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { format } from "date-fns"

interface Activity {
  id: number
  user: {
    firstName: string
    lastName: string
  }
  type: 'CONTRIBUTION' | 'LOAN' | 'MEMBER' | 'SETTINGS'
  action: string
  details: string
  timestamp: string
}

function getActivityColor(type: Activity['type']) {
  switch (type) {
    case 'CONTRIBUTION':
      return 'bg-green-100 text-green-800'
    case 'LOAN':
      return 'bg-blue-100 text-blue-800'
    case 'MEMBER':
      return 'bg-purple-100 text-purple-800'
    case 'SETTINGS':
      return 'bg-orange-100 text-orange-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function ActivityLogSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-[300px]" />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Details</TableHead>
            <TableHead>Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function ActivityLog() {
  const [searchTerm, setSearchTerm] = useState("")

  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ['activities'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/activity')
      if (!response.ok) throw new Error('Failed to fetch activities')
      return response.json()
    },
    refetchInterval: 30000 // Refetch every 30 seconds
  })

  const filteredActivities = activities?.filter((activity: Activity) => 
    activity.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    activity.details.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (isLoading) return <ActivityLogSkeleton />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input
          placeholder="Search activities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex gap-2">
          {['CONTRIBUTION', 'LOAN', 'MEMBER', 'SETTINGS'].map((type) => (
            <Badge 
              key={type}
              className={getActivityColor(type as Activity['type'])}
            >
              {type}
            </Badge>
          ))}
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Details</TableHead>
            <TableHead>Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredActivities?.map((activity: Activity) => (
            <TableRow key={activity.id}>
              <TableCell className="font-medium">
                {activity.user.firstName} {activity.user.lastName}
              </TableCell>
              <TableCell>
                <Badge 
                  variant="secondary"
                  className={getActivityColor(activity.type)}
                >
                  {activity.type}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {activity.action}
                </Badge>
              </TableCell>
              <TableCell className="max-w-md truncate">
                {activity.details}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {format(new Date(activity.timestamp), 'MMM d, yyyy HH:mm')}
              </TableCell>
            </TableRow>
          ))}
          {filteredActivities?.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No activities found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

