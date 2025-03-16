'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Search, UserPlus, RefreshCw } from 'lucide-react'

import { useToast } from "@/hooks/use-toast"
import { useUser } from "@clerk/nextjs"

type JoinStep = "search" | "request" | "confirmation"

interface Group {
  id: number
  name: string
  description: string
  members: Array<{
    user: {
      firstName: string
      lastName: string
    }
  }>
  monthlyContribution: number
}

interface SearchResponse {
  groups: Group[];
  pendingRequest: {
    cooperativeId: number;
  } | null;
}

export default function JoinGroup() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useUser()
  const [currentStep, setCurrentStep] = useState<JoinStep>("search")
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const [searchResults, setSearchResults] = useState<Group[]>([])
  const [availableGroups, setAvailableGroups] = useState<Group[]>([])
  const [pendingRequest, setPendingRequest] = useState<{ cooperativeId: number } | null>(null)
  const [isLoadingInitial, setIsLoadingInitial] = useState(true)

  // Fetch all available groups on component mount
  useEffect(() => {
    fetchAvailableGroups()
  }, [])

  // Fetch all available groups
  const fetchAvailableGroups = async () => {
    try {
      setIsLoadingInitial(true)
      const response = await fetch('/api/cooperative/groups')
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to fetch available groups')
      }
      
      const data: SearchResponse = await response.json()
      console.log('Available groups data:', data) // Debug log
      setAvailableGroups(data.groups || [])
      setPendingRequest(data.pendingRequest)
      
      // If user has a pending request, show message
      if (data.pendingRequest) {
        toast({
          title: "Notice",
          description: "You have a pending request in another group. You can only join one group at a time.",
        })
      }
    } catch (error) {
      console.error('Error fetching available groups:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch available groups. Please try again.",
      })
      setAvailableGroups([])
    } finally {
      setIsLoadingInitial(false)
    }
  }

  // Real API call to search groups
  const searchGroups = async (term: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/cooperative/groups/search?term=${encodeURIComponent(term)}`)
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to search groups')
      }
      
      const data: SearchResponse = await response.json()
      console.log('Search results data:', data) // Debug log
      setSearchResults(data.groups || [])
      setPendingRequest(data.pendingRequest)
      
      // If user has a pending request, show message
      if (data.pendingRequest) {
        toast({
          title: "Notice",
          description: "You have a pending request in another group. You can only join one group at a time.",
        })
      }
    } catch (error) {
      console.error('Error searching groups:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to search groups. Please try again.",
      })
      setSearchResults([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm) {
      // If search term is empty, show all available groups
      setSearchResults([])
      return
    }
    await searchGroups(searchTerm)
  }

  const handleJoinRequest = async () => {
    if (!selectedGroup) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/cooperative/groups/${selectedGroup.id}/join`, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to join group')
      }

      toast({
        title: "Join request sent",
        description: "The group admin will review your request.",
      })
      
      // Redirect to the Member dashboard instead of showing confirmation step
      router.push('/Dashboards/Member')
    } catch (error) {
      console.error('Error joining group:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send join request. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Determine which groups to display
  const displayGroups = searchTerm && searchResults.length > 0 ? searchResults : availableGroups || []

  // Check if a group has a pending request
  const hasPendingRequest = (groupId: number) => {
    return !!pendingRequest && pendingRequest.cooperativeId === groupId
  }

  return (
    <div className="container max-w-4xl py-6">
      <Card>
        <CardHeader>
          <CardTitle>Join a Cooperative Group</CardTitle>
          <CardDescription>
            Find and join an existing cooperative group
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={currentStep} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="search" disabled={currentStep !== "search"}>
                1. Search Groups
              </TabsTrigger>
              <TabsTrigger value="request" disabled={currentStep !== "request"}>
                2. Send Request
              </TabsTrigger>
              <TabsTrigger value="confirmation" disabled={currentStep !== "confirmation"}>
                3. Confirmation
              </TabsTrigger>
            </TabsList>

            <TabsContent value="search" className="space-y-4">
              <div className="flex gap-2">
                <div className="grid flex-1 gap-2">
                  <Label htmlFor="search">Search for a group</Label>
                  <Input
                    id="search"
                    placeholder="Enter group name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button 
                  className="self-end"
                  onClick={handleSearch}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  <span className="ml-2">Search</span>
                </Button>
                <Button
                  variant="outline"
                  className="self-end"
                  onClick={fetchAvailableGroups}
                  disabled={isLoadingInitial}
                >
                  <RefreshCw className={`h-4 w-4 ${isLoadingInitial ? 'animate-spin' : ''}`} />
                </Button>
              </div>

              <div className="space-y-4">
                {isLoading || isLoadingInitial ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                    <p className="text-sm text-muted-foreground mt-2">
                      {isLoading ? "Searching groups..." : "Loading available groups..."}
                    </p>
                  </div>
                ) : displayGroups && displayGroups.length > 0 ? (
                  <>
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">
                        {searchTerm && searchResults && searchResults.length > 0 
                          ? `Search Results for "${searchTerm}"` 
                          : "Available Cooperative Groups"}
                      </h3>
                      <p className="text-sm text-muted-foreground">{displayGroups.length} groups found</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {displayGroups.map((group) => (
                        <Card key={group.id} className="flex flex-col h-full">
                          <CardHeader>
                            <CardTitle>{group.name}</CardTitle>
                            <CardDescription>{group.members && group.members.length || 0} members</CardDescription>
                          </CardHeader>
                          <CardContent className="flex-grow flex flex-col">
                            <p className="text-sm text-muted-foreground mb-4 flex-grow">
                              {group.description}
                            </p>
                            <div className="mt-auto">
                              <p className="text-sm font-medium mb-4">
                                Monthly Contribution: ZMK {group.monthlyContribution || 0}
                              </p>
                              <Button 
                                onClick={() => {
                                  setSelectedGroup(group)
                                  setCurrentStep("request")
                                }}
                                disabled={!!pendingRequest}
                                className="w-full"
                              >
                                <UserPlus className="h-4 w-4 mr-2" />
                                {pendingRequest 
                                  ? 'Request Pending in Another Group' 
                                  : 'Select Group'
                                }
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                ) : searchTerm ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No groups found matching "{searchTerm}"</p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No cooperative groups available at the moment.</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="request" className="space-y-4">
              {selectedGroup && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Join {selectedGroup.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    You are about to request to join this cooperative group. 
                    The group admin will review your request.
                  </p>
                  <Button 
                    onClick={handleJoinRequest}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <UserPlus className="h-4 w-4 mr-2" />
                    )}
                    Send Join Request
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="confirmation" className="space-y-4">
              <div className="text-center space-y-4">
                <h3 className="text-lg font-medium">Request Sent Successfully!</h3>
                <p className="text-sm text-muted-foreground">
                  Your request to join the group has been sent. 
                  The group admin will review your request and respond soon.
                </p>
                {/* <Button onClick={() => router.push("/cooperative/groups")}>
                  View My Groups
                </Button> */}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
