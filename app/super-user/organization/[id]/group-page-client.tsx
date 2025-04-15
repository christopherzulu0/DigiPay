"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GroupDetails } from "@/components/organization/group-details"
import { GroupMembers } from "@/components/organization/group-members"
import { GroupContributions } from "@/components/organization/group-contributions"
import { GroupLoans } from "@/components/organization/group-loans"
import { GroupSettings } from "@/components/organization/group-settings"
import { GroupAnalytics } from "@/components/organization/group-analytics"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Archive,
  ArrowLeft,
  Share2,
  Download,
  Bell,
  Settings,
  MoreHorizontal,
  Star,
  StarOff,
  Loader2,
  Trash2,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUser, useAuth } from "@clerk/nextjs"

interface Cooperative {
  id: number
  name: string
  description: string
  monthlyContribution: number
  maxMembers: number
  minContribution: number
  loanInterestRate: number
  allowNewMembers: boolean
  requireKYC: boolean
  createdAt: string
  updatedAt: string
  members: {
    user: {
      firstName: string
      lastName: string
      email: string
    }
  }[]
  createdBy: {
    firstName: string
    lastName: string
    email: string
  }
}

interface GroupPageClientProps {
  params: {
    id: string
  }
}

export function GroupPageClient({ params }: GroupPageClientProps) {
  const router = useRouter()
  const { user } = useUser()
  const { getToken } = useAuth()
  const [isArchiving, setIsArchiving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [cooperative, setCooperative] = useState<Cooperative | null>(null)
  const [activeTab, setActiveTab] = useState("details")

  useEffect(() => {
    const fetchCooperative = async () => {
      try {
        setIsLoading(true)
        const token = await getToken()
        const response = await fetch(`/api/cooperatives/${params.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch cooperative")
        }

        const data = await response.json()
        setCooperative(data)
      } catch (error) {
        console.error("Error fetching cooperative:", error)
        toast.error("Failed to load group details")
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      fetchCooperative()
    }
  }, [params.id, user, getToken])

  const handleArchiveGroup = async () => {
    try {
      setIsArchiving(true)
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${params.id}/archive`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to archive cooperative")
      }

      toast.success("Group archived successfully")
      router.push("/organization")
    } catch (error) {
      console.error("Error archiving group:", error)
      toast.error("Failed to archive group")
    } finally {
      setIsArchiving(false)
    }
  }

  const handleDeleteGroup = async () => {
    try {
      setIsDeleting(true)
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${params.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to delete cooperative")
      }

      toast.success("Group deleted successfully")
      router.push("/organization")
    } catch (error) {
      console.error("Error deleting group:", error)
      toast.error("Failed to delete group")
    } finally {
      setIsDeleting(false)
    }
  }

  const toggleFavorite = async () => {
    try {
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${params.id}/favorite`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isFavorite: !isFavorite }),
      })

      if (!response.ok) {
        throw new Error("Failed to update favorite status")
      }

      setIsFavorite(!isFavorite)
      toast.success(`Group ${!isFavorite ? "added to" : "removed from"} favorites`)
    } catch (error) {
      console.error("Error updating favorite status:", error)
      toast.error("Failed to update favorite status")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!cooperative) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-2xl font-bold mb-4">Group Not Found</h1>
        <p className="text-muted-foreground mb-4">The group you're looking for doesn't exist or has been deleted.</p>
        <Link href="/super-user/organization">
          <Button>Return to Groups</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/super-user/organization">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">{cooperative.name}</h1>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleFavorite}>
                {isFavorite ? <Star className="h-5 w-5 text-amber-500 fill-amber-500" /> : <Star className="h-5 w-5" />}
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="default">Active</Badge>
              <span className="text-sm text-muted-foreground">
                Created on {new Date(cooperative.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Group Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="sm:hidden">
                <Share2 className="h-4 w-4 mr-2" />
                Share Group
              </DropdownMenuItem>
              <DropdownMenuItem className="sm:hidden">
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </DropdownMenuItem>
              <DropdownMenuItem className="sm:hidden">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleFavorite}>
                {isFavorite ? (
                  <>
                    <StarOff className="h-4 w-4 mr-2" />
                    Remove from Favorites
                  </>
                ) : (
                  <>
                    <Star className="h-4 w-4 mr-2" />
                    Add to Favorites
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="h-4 w-4 mr-2" />
                Group Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                <Archive className="h-4 w-4 mr-2" />
                Archive Group
              </DropdownMenuItem>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Group
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the group and remove all associated
                      data from our servers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteGroup}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeleting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        <>Delete</>
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="hidden sm:flex">
                <Archive className="h-4 w-4 mr-2" />
                Archive Group
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action will archive the group. Archived groups will no longer be active, but their data will be
                  preserved.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleArchiveGroup} disabled={isArchiving}>
                  {isArchiving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Archiving...
                    </>
                  ) : (
                    <>Archive</>
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle>Group Summary</CardTitle>
          <CardDescription>Key information about this group</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Members</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{cooperative.members.length}</p>
              <Badge variant="outline" className="text-xs font-normal">
                <ArrowLeft className="h-3 w-3 rotate-45 text-green-500 mr-1" />
                Max: {cooperative.maxMembers}
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Monthly Contribution</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">K {cooperative.monthlyContribution.toLocaleString()}</p>
              <Badge variant="outline" className="text-xs font-normal">
                Min: K {cooperative.minContribution.toLocaleString()}
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Loan Interest Rate</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{cooperative.loanInterestRate}%</p>
              <Badge variant="outline" className="text-xs font-normal">
                {cooperative.requireKYC ? "KYC Required" : "No KYC"}
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Group Admin</p>
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  {cooperative.createdBy.firstName[0]}
                  {cooperative.createdBy.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">
                  {cooperative.createdBy.firstName} {cooperative.createdBy.lastName}
                </p>
                <p className="text-xs text-muted-foreground">{cooperative.createdBy.email}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="details" className="space-y-4" onValueChange={setActiveTab}>
        <div className="border-b">
          <TabsList className="h-10 w-full justify-start rounded-none bg-transparent p-0">
            <TabsTrigger
              value="details"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Details
            </TabsTrigger>
            <TabsTrigger
              value="members"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Members
            </TabsTrigger>
            <TabsTrigger
              value="contributions"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Contributions
            </TabsTrigger>
            <TabsTrigger
              value="loans"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Loans
            </TabsTrigger>
            {/* <TabsTrigger
              value="analytics"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Analytics
            </TabsTrigger> */}
            <TabsTrigger
              value="settings"
              className="rounded-none border-b-2 border-transparent px-4 pb-3 pt-2 data-[state=active]:border-primary"
            >
              Settings
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="details" className="space-y-4">
          <GroupDetails id={params.id} />
        </TabsContent>
        <TabsContent value="members" className="space-y-4">
          <GroupMembers id={params.id} />
        </TabsContent>
        <TabsContent value="contributions" className="space-y-4">
          <GroupContributions id={params.id} />
        </TabsContent>
        <TabsContent value="loans" className="space-y-4">
          <GroupLoans id={params.id} />
        </TabsContent>
        {/* <TabsContent value="analytics" className="space-y-4">
          <GroupAnalytics id={params.id} />
        </TabsContent> */}
        <TabsContent value="settings" className="space-y-4">
          <GroupSettings id={params.id} />
        </TabsContent>
      </Tabs>
    </div>
  )
} 