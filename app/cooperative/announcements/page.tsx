'use client'

import { useQuery } from "@tanstack/react-query"
import { AnnouncementsList } from "@/components/announcements-list"
import { CreateAnnouncementDialog } from "@/components/create-announcement-dialog"
import { Button } from "@/components/ui/button"
import { MessageSquarePlus } from "lucide-react"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

interface Cooperative {
  id: number
  name: string
  description: string
  monthlyContribution: number
  groupRules: string
  image: string
}

export default function AnnouncementsPage() {
  const { data: cooperative } = useQuery<Cooperative>({
    queryKey: ['cooperative'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/settings')
      if (!response.ok) {
        throw new Error('Failed to fetch cooperative')
      }
      return response.json()
    }
  })

  return (
    <Suspense fallback={<SkeletonLoader/>}>
      <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Announcements</h1>
        {cooperative && (
          <CreateAnnouncementDialog cooperativeId={cooperative.id}>
            <Button>
              <MessageSquarePlus className="mr-2 h-4 w-4" />
              Create Announcement
            </Button>
          </CreateAnnouncementDialog>
        )}
      </div>
      <AnnouncementsList />
    </div>
    </Suspense>
  )
}

