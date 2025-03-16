'use client'

import { useQuery } from "@tanstack/react-query"
import { GroupsList } from "@/components/groups-list"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { FolderPlus, UserPlus, Loader2 } from "lucide-react"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

export default function GroupsPage() {
  const { data: groups, isLoading } = useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/groups')
      if (!response.ok) {
        throw new Error('Failed to fetch groups')
      }
      return response.json()
    }
  })

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Cooperative Groups</h1>
        {/* <div className="space-x-4">
          <Button asChild>
            <Link href="/cooperative/groups/create">
              <FolderPlus className="mr-2 h-4 w-4" />
              Create Group
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/cooperative/groups/join">
              <UserPlus className="mr-2 h-4 w-4" />
              Join Group
            </Link>
          </Button>
        </div> */}
      </div>
      
    <Suspense fallback={<SkeletonLoader/>}>
        <GroupsList groups={groups} />
        </Suspense>
      
    </div>
  )
}

