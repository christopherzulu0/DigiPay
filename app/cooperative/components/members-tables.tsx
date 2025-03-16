'use client'

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Loader2, MoreHorizontal, Check, X, Ban } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Member {
  id: number
  user: {
    firstName: string
    lastName: string
    email: string
  }
  status: "PENDING" | "APPROVED" | "REJECTED" | "BANNED"
  joinedDate: string
  isBanned: boolean
}

export interface MembersTableProps {
  filter?: "all" | "active" | "pending"
  searchTerm?: string
}

export function MembersTable({ filter = "all", searchTerm = "" }: MembersTableProps) {
  const { toast } = useToast()
  const { data: members = [], isLoading, refetch } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/members', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }
      return response.json()
    }
  })

  // Filter and search members
  const filteredMembers = members.filter(member => {
    // First apply status filter
    const statusMatch = filter === "all" ? true :
      filter === "active" ? member.status === "APPROVED" :
      filter === "pending" ? member.status === "PENDING" : true;

    // Then apply search filter if there's a search term
    const searchLower = searchTerm.toLowerCase();
    const searchMatch = !searchTerm || 
      member.user.firstName.toLowerCase().includes(searchLower) ||
      member.user.lastName.toLowerCase().includes(searchLower) ||
      member.user.email.toLowerCase().includes(searchLower);

    return statusMatch && searchMatch;
  });

  const handleMemberAction = async (
    e: Event,
    memberId: number, 
    action: 'approve' | 'reject' | 'ban' | 'unban' | 'delete'
  ) => {
    try {
      const response = await fetch(`/api/cooperative/members/${memberId}/${action}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to update member status')
      }

      const updatedMember = await response.json()
      console.log('Response from server:', updatedMember)

      // Force invalidate the query to get fresh data
      await refetch()

      toast({
        title: "Success",
        description: `Member has been ${action}ed successfully`,
      })
    } catch (error) {
      console.error('Error in handleMemberAction:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update member",
      })
    }
  }

  const getBadgeVariant = (status: Member['status']) => {
    switch (status) {
      case "APPROVED":
        return "success"
      case "PENDING":
        return "default"
      case "BANNED":
        return "destructive"
      case "REJECTED":
        return "secondary"
      default:
        return "default"
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!filteredMembers.length) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No members found</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined Date</TableHead>
            <TableHead className="w-[100px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredMembers.map((member) => (
            <TableRow 
              key={member.id}
              className={member.status === "BANNED" ? "bg-red-50" : undefined}
            >
              <TableCell className="font-medium">
                {member.user.firstName} {member.user.lastName}
              </TableCell>
              <TableCell>{member.user.email}</TableCell>
              <TableCell>
                <Badge variant={getBadgeVariant(member.status)}>
                  {member.status}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(member.joinedDate).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {member.status === "PENDING" && (
                      <>
                        <DropdownMenuItem
                          onSelect={(e) => handleMemberAction(e, member.id, 'approve')}
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(e) => handleMemberAction(e, member.id, 'reject')}
                          className="text-red-600"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Reject
                        </DropdownMenuItem>
                      </>
                    )}
                    {member.status === "APPROVED" && (
                      <DropdownMenuItem
                        onSelect={(e) => handleMemberAction(e, member.id, 'ban')}
                        className="text-red-600"
                      >
                        <Ban className="mr-2 h-4 w-4" />
                        Ban Member
                      </DropdownMenuItem>
                    )}
                    {member.status === "BANNED" && (
                      <>
                        <DropdownMenuItem
                          onSelect={(e) => handleMemberAction(e, member.id, 'unban')}
                          className="text-green-600"
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Unban Member
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(e) => handleMemberAction(e, member.id, 'delete')}
                          className="text-red-600"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Delete Member
                        </DropdownMenuItem>
                      </>
                    )}
                    {member.status === "REJECTED" && (
                      <DropdownMenuItem
                        onSelect={(e) => handleMemberAction(e, member.id, 'approve')}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Approve Member
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 