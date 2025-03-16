'use client'

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, ArrowLeft, Users, DollarSign, Calendar, Info } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

interface Member {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  status: "PENDING" | "APPROVED" | "REJECTED";
}

interface Group {
  id: number;
  name: string;
  description: string;
  groupRules: string;
  monthlyContribution: number;
  image: string;
  createdAt: string;
  members: Member[];
  currentUserId?: string;
}

export default function GroupDetailsPage() {
  const router = useRouter()
  const { groupId } = useParams()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: group, isLoading } = useQuery<Group>({
    queryKey: ['group', groupId],
    queryFn: async () => {
      const response = await fetch(`/api/cooperative/groups/${groupId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch group')
      }
      return response.json()
    }
  })

  const joinMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/cooperative/groups/${groupId}/join`, {
        method: 'POST',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to join group')
      }
      return response.json()
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your request to join has been sent.",
      })
      queryClient.invalidateQueries({ queryKey: ['group', groupId] })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to join group",
      })
    },
  })

  const isUserMember = group?.members?.some((member: Member) => 
    member.user.id === group.currentUserId && member.status === "APPROVED"
  )
  const isPendingMember = group?.members?.some((member: Member) => 
    member.user.id === group.currentUserId && member.status === "PENDING"
  )

  const handleJoinGroup = () => {
    joinMutation.mutate()
  }

  // if (isLoading) {
  //   return (
  //     <div className="flex justify-center items-center h-screen">
  //       <Loader2 className="h-8 w-8 animate-spin" />
  //     </div>
  //   )
  // }

  
   if (!group) {
    return (
      
      <div className="container mx-auto py-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Group not found</h1>
          <Button onClick={() => router.back()} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
     
    )
  }

 

  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Groups
      </Button>

     <Suspense fallback={<SkeletonLoader/>}>
     <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {group.image && (
            <img 
              src={group.image || "/placeholder.svg"} 
              alt={group.name}
              className="w-full rounded-lg object-cover aspect-video shadow-md" 
            />
          )}
          <h1 className="text-3xl font-bold mt-6 mb-2">{group.name}</h1>
          <p className="text-muted-foreground">{group.description}</p>
          
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Info className="h-5 w-5 mr-2" />
                Group Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="prose max-w-none"
                dangerouslySetInnerHTML={{ __html: group.groupRules }} 
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Group Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center">
                <Users className="h-5 w-5 mr-3 text-blue-500" />
                <span className="font-medium">
                  {(() => {
                    console.log("All members:", group.members);
                    const approvedMembers = group.members.filter((member: Member) => member.status === "APPROVED");
                    console.log("Approved members:", approvedMembers);
                    return approvedMembers.length;
                  })()} Members
                </span>
              </div>
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 mr-3 text-green-500" />
                <span className="font-medium">ZMK {group.monthlyContribution} Monthly Contribution</span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 mr-3 text-purple-500" />
                <span className="font-medium">Created {new Date(group.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isUserMember ? (
                <Button className="w-full" disabled>
                  Already a Member
                </Button>
              ) : isPendingMember ? (
                <Button className="w-full" disabled>
                  Request Pending
                </Button>
              ) : (
                <Button 
                  className="w-full" 
                  onClick={handleJoinGroup}
                  disabled={joinMutation.isPending}
                >
                  {joinMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    'Join Group'
                  )}
                </Button>
              )}
              <Button variant="outline" className="w-full">
                Contact Admin
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
     </Suspense>
    </div>
  )
}