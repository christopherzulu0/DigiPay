"use client"

import * as React from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { UserCog } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Role = "GROUP_ADMIN" |"GROUP_MEMBER" | "KYC_ADMIN" | "LOAN_ADMIN" | "CONTRIBUTION_ADMIN"

const roles: Role[] = ["GROUP_ADMIN","GROUP_MEMBER", "KYC_ADMIN", "LOAN_ADMIN", "CONTRIBUTION_ADMIN"]

function formatRole(role: Role | undefined) {
  if (!role) return ''
  return role.split('_').join(' ')
}

interface Member {
  id: number
  role: Role
  status: string
  user: {
    firstName: string
    lastName: string
    email: string
    role: Role
  }
}

function RoleManagementSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-[200px]" />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              <TableCell><Skeleton className="h-8 w-[150px]" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function RoleManagement() {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [selectedMember, setSelectedMember] = React.useState<Member | null>(null)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [selectedRole, setSelectedRole] = React.useState<Role | null>(null)
  const [announcementDialogOpen, setAnnouncementDialogOpen] = React.useState(false)
  const [announcementTitle, setAnnouncementTitle] = React.useState("")
  const [announcementContent, setAnnouncementContent] = React.useState("")
  const queryClient = useQueryClient()

  const { data: members, isLoading } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/roles')
      if (!response.ok) throw new Error('Failed to fetch members')
      const data = await response.json()
      return data.members
    }
  })

  const updateRole = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: number, role: Role }) => {
      const response = await fetch('/api/cooperative/roles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, role })
      })
      if (!response.ok) throw new Error('Failed to update role')
      return response.json()
    },
    onSuccess: (data) => {
      // Update the local data immediately
      queryClient.setQueryData<Member[]>(['members'], (oldData) => {
        if (!oldData) return oldData
        return oldData.map(member => {
          if (member.id === selectedMember?.id) {
            return {
              ...member,
              role: selectedRole as Role,
              user: {
                ...member.user,
                role: selectedRole as Role
              }
            }
          }
          return member
        })
      })
      
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success('Role Updated', {
        description: `${selectedMember?.user.firstName} ${selectedMember?.user.lastName}'s role has been updated to ${formatRole(selectedRole as Role)}`,
        duration: 4000,
        action: {
          label: 'Dismiss',
          onClick: () => {},
        },
      })
      setIsDialogOpen(false)
      setSelectedRole(null)
    },
    onError: (error) => {
      toast.error('Update Failed', {
        description: 'There was a problem updating the member role. Please try again.',
        duration: 4000,
        action: {
          label: 'Retry',
          onClick: () => {
            if (selectedMember && selectedRole) {
              updateRole.mutate({ memberId: selectedMember.id, role: selectedRole })
            }
          },
        },
      })
      setSelectedRole(null)
    }
  })

  const addAnnouncementMutation = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      const response = await fetch("/api/cooperative/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create announcement")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] })
      toast.success("Announcement created successfully")
      setAnnouncementDialogOpen(false)
      setAnnouncementTitle("")
      setAnnouncementContent("")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create announcement")
    },
  })

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role)
  }

  const handleUpdateRole = () => {
    if (!selectedMember || !selectedRole) return
    updateRole.mutate({ memberId: selectedMember.id, role: selectedRole })
  }

  const handleAddAnnouncement = async () => {
    await addAnnouncementMutation.mutateAsync({ title: announcementTitle, content: announcementContent })
  }

  const filteredMembers = React.useMemo(() => {
    return members?.filter(
      (member: Member) =>
        member.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.role.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [members, searchTerm])

  if (isLoading) return <RoleManagementSkeleton />

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <Input
          placeholder="Search members..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Button onClick={() => setAnnouncementDialogOpen(true)}>Create Announcement</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Current Role</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredMembers?.map((member: Member) => (
            <TableRow key={member.id}>
              <TableCell>
                {member.user.firstName} {member.user.lastName}
              </TableCell>
              <TableCell>{member.user.email}</TableCell>
              <TableCell>
                <Badge 
                  variant="secondary" 
                  className={`font-medium ${
                    member.role === 'GROUP_MEMBER' ? 'bg-slate-100' :
                    member.role === 'KYC_ADMIN' ? 'bg-blue-100' :
                    member.role === 'LOAN_ADMIN' ? 'bg-green-100' :
                    'bg-purple-100'
                  }`}
                >
                  {formatRole(member.role)}
                </Badge>
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedMember(member)
                    setSelectedRole(null)
                    setIsDialogOpen(true)
                  }}
                  className="flex items-center gap-2"
                >
                  <UserCog className="h-4 w-4" />
                  Change Role
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Member Role</DialogTitle>
            <DialogDescription>
              Change role for {selectedMember?.user.firstName} {selectedMember?.user.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Current Role</Label>
              <div className="px-3 py-2 border rounded-md bg-muted">
                <Badge 
                  variant="secondary" 
                  className={`font-medium ${
                    selectedMember?.role === 'GROUP_MEMBER' ? 'bg-slate-100' :
                    selectedMember?.role === 'KYC_ADMIN' ? 'bg-blue-100' :
                    selectedMember?.role === 'LOAN_ADMIN' ? 'bg-green-100' :
                    selectedMember?.role === 'GROUP_ADMIN' ? 'bg-yellow-100' :
                    'bg-purple-100'
                  }`}
                >
                  {formatRole(selectedMember?.role)}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Label>New Role</Label>
              <Select
                onValueChange={(value: Role) => handleRoleChange(value)}
                value={selectedRole || undefined}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem 
                      key={role} 
                      value={role}
                      disabled={role === selectedMember?.role}
                    >
                      {formatRole(role)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDialogOpen(false)
                setSelectedRole(null)
              }}
              disabled={updateRole.isPending}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateRole}
              disabled={updateRole.isPending || !selectedRole}
            >
              {updateRole.isPending ? (
                <>
                  <UserCog className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={announcementDialogOpen} onOpenChange={setAnnouncementDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Announcement</DialogTitle>
            <DialogDescription>Share an announcement with your cooperative group.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              placeholder="Announcement Title"
            />
            <Label htmlFor="content">Content</Label>
            <Input
              id="content"
              value={announcementContent}
              onChange={(e) => setAnnouncementContent(e.target.value)}
              placeholder="Announcement Content"
              as="textarea"
            />
          </div>
          <DialogFooter>
            <Button onClick={() => setAnnouncementDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddAnnouncement}>Post Announcement</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

