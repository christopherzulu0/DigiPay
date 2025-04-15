"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuth } from "@clerk/nextjs"
import { format } from "date-fns"
import { Loader2 } from "lucide-react"

interface Cooperative {
  id: number
  name: string
  description: string
  groupRules: string
  monthlyContribution: number
  image: string | null
  createdAt: string
  maxMembers: number
  minContribution: number
  loanInterestRate: number
  allowNewMembers: boolean
  requireKYC: boolean
  members: {
    id: number
    userId: number
    cooperativeId: number
    role: string
    status: string
    joinedDate: string
    isBanned: boolean
    bannedAt: string | null
    bannedBy: number | null
    user: {
      id: number
      firstName: string
      lastName: string
      email: string
    }
    cooperative: Cooperative
    bannedByUser: User | null
  }[]
  createdBy: {
    firstName: string
    lastName: string
    email: string
  }
}

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

interface GroupDetailsProps {
  id: string
}

export function GroupDetails({ id }: GroupDetailsProps) {
  const { getToken } = useAuth()
  const [cooperative, setCooperative] = useState<Cooperative | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCooperative = async () => {
      try {
        console.log("Fetching cooperative with ID:", id)
        const token = await getToken()
        const response = await fetch(`/api/cooperatives/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.error("API Error:", errorData)
          throw new Error(errorData.message || "Failed to fetch cooperative")
        }

        const data = await response.json()
        console.log("Received cooperative data:", data)
        
        // Validate the data matches the expected cooperative
        if (data.id !== parseInt(id)) {
          console.error("ID mismatch:", { expected: id, received: data.id })
          throw new Error("Received data for wrong cooperative")
        }

        setCooperative(data)
      } catch (err) {
        console.error("Error fetching cooperative:", err)
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchCooperative()
    }
  }, [id, getToken])

  const formatGroupRules = (rules: string) => {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rules;

    // Get the text content while preserving line breaks
    const textContent = tempDiv.innerText
      .replace(/\n\s*\n/g, '\n\n') // Normalize multiple line breaks
      .trim();

    return textContent;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (!cooperative) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Group not found</p>
      </div>
    )
  }

  // Log all members for debugging
  console.log("All members:", cooperative.members)

  // Filter for approved administrators who are not banned
  const admins = cooperative.members.filter(member => {
    // Check for specific admin roles
    const isAdmin = ["GROUP_ADMIN", "CONTRIBUTION_ADMIN", "LOAN_ADMIN", "KYC_ADMIN"].includes(member.role)
    const isApproved = member.status === "APPROVED"
    const isNotBanned = !member.isBanned

    return isAdmin && isApproved && isNotBanned
  })

  console.log("Filtered admins:", admins)

  const formattedRules = formatGroupRules(cooperative.groupRules)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Group Information</CardTitle>
          <CardDescription>Basic information about this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Group Name</h3>
              <p className="text-base">{cooperative.name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Created On</h3>
              <p className="text-base">{format(new Date(cooperative.createdAt), "MMMM d, yyyy")}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
              <Badge variant={cooperative.allowNewMembers ? "default" : "secondary"}>
                {cooperative.allowNewMembers ? "Active" : "Closed"}
              </Badge>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Maximum Members</h3>
              <p className="text-base">{cooperative.maxMembers}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Minimum Contribution</h3>
              <p className="text-base">K {cooperative.minContribution.toFixed(2)}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Loan Interest Rate</h3>
              <p className="text-base">{cooperative.loanInterestRate.toFixed(2)}%</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Description</h3>
            <p className="text-base mt-1">{cooperative.description}</p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Group Rules</h3>
            <div className="mt-1">
              <pre className="whitespace-pre-wrap font-sans text-base">
                {formattedRules}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Group Administrators</CardTitle>
          <CardDescription>People who manage this group</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {admins.length === 0 ? (
              <p className="text-muted-foreground">No administrators found</p>
            ) : (
              admins.map((admin) => (
                <div key={admin.id} className="flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage 
                      src={`https://avatar.vercel.sh/${admin.user.email}`} 
                      alt={`${admin.user.firstName} ${admin.user.lastName}`} 
                    />
                    <AvatarFallback>
                      {admin.user.firstName[0]}
                      {admin.user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {admin.user.firstName} {admin.user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {admin.role.replace("_", " ")}
                    </p>
                  </div>
                  {admin.role === "ADMIN" && (
                    <Badge className="ml-auto">Primary</Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

