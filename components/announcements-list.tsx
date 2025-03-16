"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { MessageSquare } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

type Announcement = {
  id: number
  title: string
  content: string
  createdAt: string
  author: {
    firstName: string
    lastName: string
  }
}

type EnhancedAnnouncement = Announcement & {
  source: 'regular' | 'admin'
}

export function AnnouncementsList() {
  // Fetch regular announcements
  const regularAnnouncementsQuery = useQuery<Announcement[]>({
    queryKey: ['announcements'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/announcements', {
        credentials: 'include'
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch regular announcements')
      }
      const data = await response.json()
      console.log('Regular announcements:', data)
      return data.data || [] // Handle the data wrapper from the API
    }
  })

  // Fetch group admin announcements
  const adminAnnouncementsQuery = useQuery<Announcement[]>({
    queryKey: ['adminAnnouncements'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/announcements/GroupAdmin', {
        credentials: 'include'
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch admin announcements')
      }
      const data = await response.json()
      console.log('Admin announcements:', data)
      return data || []
    }
  })

  // Combine and sort all announcements with source identification and deduplication
  const allAnnouncements = React.useMemo(() => {
    const regular = (regularAnnouncementsQuery.data || []).map(a => ({ ...a, source: 'regular' as const }))
    const admin = (adminAnnouncementsQuery.data || []).map(a => ({ ...a, source: 'admin' as const }))
    
    // Create a Map to deduplicate by ID
    const uniqueAnnouncements = new Map()
    
    // Add regular announcements first
    regular.forEach(announcement => {
      uniqueAnnouncements.set(announcement.id, announcement)
    })
    
    // Add admin announcements, potentially overwriting regular ones if same ID
    admin.forEach(announcement => {
      uniqueAnnouncements.set(announcement.id, announcement)
    })
    
    // Convert Map back to array and sort
    const combined = Array.from(uniqueAnnouncements.values())
    console.log('Combined unique announcements:', combined)
    
    return combined.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [regularAnnouncementsQuery.data, adminAnnouncementsQuery.data])

  // Handle loading state
  if (regularAnnouncementsQuery.isLoading || adminAnnouncementsQuery.isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Announcements</CardTitle>
          <CardDescription>Stay informed about important updates and news</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-lg bg-gray-50 animate-pulse">
                <div className="flex items-start space-x-4">
                  <div className="w-6 h-6 bg-blue-200 rounded" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="flex justify-between items-center">
                      <div className="h-2 bg-gray-200 rounded w-1/6" />
                      <div className="h-2 bg-gray-200 rounded w-1/6" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Handle errors
  if (regularAnnouncementsQuery.error || adminAnnouncementsQuery.error) {
    const errorMessage = regularAnnouncementsQuery.error instanceof Error 
      ? regularAnnouncementsQuery.error.message 
      : adminAnnouncementsQuery.error instanceof Error 
        ? adminAnnouncementsQuery.error.message 
        : 'Failed to load announcements'

    toast.error(errorMessage)
    
    return (
      <Card>
        <CardHeader>
          <CardTitle>Announcements</CardTitle>
          <CardDescription>Stay informed about important updates and news</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-destructive">
            Failed to load announcements. Please try again later.
          </div>
        </CardContent>
      </Card>
    )
  }

  // Handle no announcements
  if (!allAnnouncements.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Announcements</CardTitle>
          <CardDescription>Stay informed about important updates and news</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No announcements yet
          </div>
        </CardContent>
      </Card>
    )
  }

  // Render announcements
  return (
    <Card>
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
        <CardDescription>Stay informed about important updates and news</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {allAnnouncements.map((announcement) => (
            <li key={`${announcement.source}-${announcement.id}`} className="p-4 rounded-lg bg-gray-50">
              <div className="flex items-start space-x-4">
                <MessageSquare className="mt-1 text-blue-500" />
                <div>
                  <h3 className="font-semibold">{announcement.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{announcement.content}</p>
                  <div className="flex justify-between items-center mt-2 gap-2">
                    <p className="text-xs text-gray-400">
                      By {announcement.author.firstName} {announcement.author.lastName}
                      {announcement.source === 'admin' && ' (Admin)'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(announcement.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

