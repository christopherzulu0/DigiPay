"use client"

import * as React from "react"
import { Loader2, UserPlus, Search, MoreVertical, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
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

type Member = {
  id: string
  email: string
  role: string
  status: "APPROVED" | "REJECTED" | "BANNED"
  joinedDate: string
  cooperativeId: number
  user: {
    firstName: string
    lastName: string
    email: string
  }
}

export default function InvitesList() {
  const [searchTerm, setSearchTerm] = React.useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()
  
  const { data: members, isLoading } = useQuery<Member[]>({
    queryKey: ["members"],
    queryFn: async () => {
      const response = await fetch("/api/cooperative/members-list", {
        method: "GET",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
        credentials: "include"
      })
      if (!response.ok) {
        throw new Error("Failed to fetch members")
      }
      const data = await response.json()
      return data
    },
  })

  const deleteMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const response = await fetch(`/api/cooperative/members-list/${memberId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to delete member")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] })
      toast({
        title: "Success",
        description: "Member deleted successfully",
      })
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete member",
      })
    },
  })

  const handleDelete = async (memberId: string) => {
    try {
      await deleteMemberMutation.mutateAsync(memberId)
    } catch (error) {
      console.error('Error deleting member:', error)
    }
  }

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  }

  const filteredMembers = React.useMemo(() => {
    if (!members) return []
    return members.filter(
      (member) =>
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [members, searchTerm])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>Manage members in your cooperative group</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Members</CardTitle>
            <CardDescription>Manage members in your cooperative group</CardDescription>
          </div>
          <Button>
            <UserPlus className="mr-2 h-4 w-4" /> Invite Member
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center py-4">
          <Input
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Search className="ml-2 h-4 w-4 text-muted-foreground" />
        </div>
        {!filteredMembers.length ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No members found</p>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Added By</TableHead>
                  <TableHead>Date Added</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarImage
                            src={`https://api.dicebear.com/6.x/initials/svg?seed=${member.user?.firstName} ${member.user?.lastName}`}
                          />
                          <AvatarFallback>
                            {member.user?.firstName?.[0]}
                            {member.user?.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div>{member.user ? `${member.user.firstName} ${member.user.lastName}` : "Unknown"}</div>
                          <div className="text-sm text-muted-foreground">{member.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{member.role.replace("_", " ")}</TableCell>
                    <TableCell>
                      {member.user ? `${member.user.firstName} ${member.user.lastName}` : "Unknown"}
                    </TableCell>
                    <TableCell>{formatDate(member.joinedDate)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          member.status === "APPROVED"
                            ? "success"
                            : member.status === "REJECTED"
                              ? "destructive"
                              : "default"
                        }
                      >
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>View details</DropdownMenuItem>
                          <DropdownMenuItem>Edit role</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove member
                              </DropdownMenuItem>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Member</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to remove {member.user?.firstName} {member.user?.lastName} from the cooperative? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(member.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  {deleteMemberMutation.isPending ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Deleting...
                                    </>
                                  ) : (
                                    "Delete"
                                  )}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

