"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Ban,
  Check,
  Clock,
  Edit,
  Eye,
  Loader2,
  MoreHorizontal,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  UserCheck,
  UserCog,
  UserX,
} from "lucide-react"
import { toast } from "sonner"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  primaryContact: string
  status: "APPROVED" | "PENDING" | "BANNED" | "REJECTED"
  role: "ADMIN" | "KYC_ADMIN" | "GROUP_ADMIN" | "CONTRIBUTION_ADMIN" | "LOAN_ADMIN" | "GROUP_MEMBER" | "GUEST"
  memberId: string
  joinedDate: string
  lastActive?: string
  kyc?: {
    status: "VERIFIED" | "PENDING" | "UNVERIFIED" | "REJECTED"
  }
  avatar?: string
  residentialAddress?: string
  nrcPassportNumber?: string
}

interface MembersDataTableProps {
  selectedTab: string
  searchQuery: string
  currentPage: number
  itemsPerPage: number
  selectedMembers: string[]
  setSelectedMembers: (members: string[]) => void
}

type StatusType = "ACTIVE" | "PENDING" | "BANNED" | "REJECTED"
type RoleType = "ADMIN" | "KYC_ADMIN" | "GROUP_ADMIN" | "CONTRIBUTION_ADMIN" | "LOAN_ADMIN" | "GROUP_MEMBER" | "GUEST"
type KycStatusType = "VERIFIED" | "PENDING" | "UNVERIFIED" | "REJECTED"

export function MembersDataTable({
  selectedTab,
  searchQuery,
  currentPage,
  itemsPerPage,
  selectedMembers,
  setSelectedMembers,
}: MembersDataTableProps) {
  const queryClient = useQueryClient()
  const [isLoading, setIsLoading] = useState(false)
  const [actionMember, setActionMember] = useState<Member | null>(null)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false)
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState("")
  const [rejectReason, setRejectReason] = useState("")
  const [banReason, setBanReason] = useState("")
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    primaryContact: "",
    residentialAddress: "",
    nrcPassportNumber: ""
  })

  const { data: members = [], isLoading: isLoadingMembers } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/all-users')
      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }
      return response.json()
    }
  })

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, action, reason, role }: { id: string, action: string, reason?: string, role?: string }) => {
      const response = await fetch('/api/all-users', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, action, reason, role }),
      })

      if (!response.ok) {
        throw new Error(`Failed to ${action.toLowerCase()} user`)
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
    },
    onError: (error) => {
      toast.error(`Failed to process user action: ${error.message}`)
    }
  })

  // Filter members based on selected tab
  const filteredMembers = members
    .filter((member: Member) => {
      if (selectedTab === "all") return true
      return member.status === selectedTab.toUpperCase()
    })
    .filter((member: Member) => {
      if (!searchQuery) return true
      const searchLower = searchQuery.toLowerCase()
      return (
        `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchLower) ||
        member.email.toLowerCase().includes(searchLower) ||
        member.memberId.toLowerCase().includes(searchLower)
      )
    })

  const toggleSelectAll = () => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([])
    } else {
      setSelectedMembers(filteredMembers.map((member: Member) => member.id))
    }
  }

  const toggleSelectMember = (id: string) => {
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter((memberId: string) => memberId !== id))
    } else {
      setSelectedMembers([...selectedMembers, id])
    }
  }

  const handleApproveUser = async (member: Member) => {
    setIsLoading(true)
    try {
      await updateUserMutation.mutateAsync({ 
        id: member.id,
        action: 'APPROVE'
      })
      toast.success(`${member.firstName} ${member.lastName} has been approved`)
    } catch (error) {
      console.error('Error approving user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRejectUser = async () => {
    if (!actionMember) return

    setIsLoading(true)
    try {
      await updateUserMutation.mutateAsync({ 
        id: actionMember.id,
        action: 'REJECT',
        reason: rejectReason 
      })
      toast.success(`${actionMember.firstName} ${actionMember.lastName} has been rejected`)
      setIsRejectDialogOpen(false)
      setRejectReason("")
    } catch (error) {
      console.error('Error rejecting user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleBanUser = async () => {
    if (!actionMember) return

    setIsLoading(true)
    try {
      await updateUserMutation.mutateAsync({ 
        id: actionMember.id,
        action: 'BAN',
        reason: banReason 
      })
      toast.success(`${actionMember.firstName} ${actionMember.lastName} has been banned`)
      setIsBanDialogOpen(false)
      setBanReason("")
    } catch (error) {
      console.error('Error banning user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnbanUser = async (member: Member) => {
    setIsLoading(true)
    try {
      await updateUserMutation.mutateAsync({ 
        id: member.id,
        action: 'UNBAN'
      })
      toast.success(`${member.firstName} ${member.lastName} has been unbanned`)
    } catch (error) {
      console.error('Error unbanning user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAssignRole = async () => {
    if (!actionMember || !selectedRole) return

    setIsLoading(true)
    try {
      await updateUserMutation.mutateAsync({ 
        id: actionMember.id,
        action: 'ASSIGN_ROLE',
        role: selectedRole
      })
      toast.success(`Role updated for ${actionMember.firstName} ${actionMember.lastName}`)
      setIsRoleDialogOpen(false)
      setSelectedRole("")
    } catch (error) {
      console.error('Error assigning role:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewDetails = (member: Member) => {
    setActionMember(member)
    setIsViewDialogOpen(true)
  }

  const handleEditMember = (member: Member) => {
    setActionMember(member)
    setEditFormData({
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      primaryContact: member.primaryContact,
      residentialAddress: member.residentialAddress || "",
      nrcPassportNumber: member.nrcPassportNumber || ""
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateMember = async () => {
    if (!actionMember) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/all-users/${actionMember.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editFormData),
      })

      if (!response.ok) {
        throw new Error('Failed to update member')
      }

      toast.success('Member updated successfully')
      setIsEditDialogOpen(false)
      queryClient.invalidateQueries({ queryKey: ['members'] })
    } catch (error) {
      toast.error('Failed to update member')
      console.error('Error updating member:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string): string => {
    try {
      if (!dateString) return "N/A"
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return "Invalid date"
      
      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date)
    } catch (error) {
      return "Invalid date"
    }
  }

  const formatDateTime = (dateTimeString: string): string => {
    try {
      if (!dateTimeString) return "N/A"
      const date = new Date(dateTimeString)
      if (isNaN(date.getTime())) return "Invalid date"

      return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date)
    } catch (error) {
      return "Invalid date"
    }
  }

  const getTimeAgo = (dateTimeString: string): string => {
    try {
      if (!dateTimeString) return "N/A"
      const date = new Date(dateTimeString)
      if (isNaN(date.getTime())) return "Invalid date"

      const now = new Date()
      const diffMs = now.getTime() - date.getTime()
      if (diffMs < 0) return "Future date"

      const diffSec = Math.round(diffMs / 1000)
      const diffMin = Math.round(diffSec / 60)
      const diffHour = Math.round(diffMin / 60)
      const diffDay = Math.round(diffHour / 24)

      if (diffSec < 60) return `${diffSec} seconds ago`
      if (diffMin < 60) return `${diffMin} minutes ago`
      if (diffHour < 24) return `${diffHour} hours ago`
      if (diffDay < 30) return `${diffDay} days ago`
      return formatDate(dateTimeString)
    } catch (error) {
      return "Invalid date"
    }
  }

  const getStatusBadge = (status: StatusType) => {
    switch (status) {
      case "ACTIVE":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
          >
            <div className="flex items-center">
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5"></div>
              Active
            </div>
          </Badge>
        )
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
          >
            <div className="flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Pending
            </div>
          </Badge>
        )
      case "BANNED":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
          >
            <div className="flex items-center">
              <Ban className="h-3 w-3 mr-1" />
              Banned
            </div>
          </Badge>
        )
      case "REJECTED":
        return (
          <Badge
            variant="outline"
            className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700"
          >
            <div className="flex items-center">
              <UserX className="h-3 w-3 mr-1" />
              Rejected
            </div>
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getKycStatusBadge = (status: KycStatusType) => {
    switch (status) {
      case "VERIFIED":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
          >
            <div className="flex items-center">
              <Check className="h-3 w-3 mr-1" />
              Verified
            </div>
          </Badge>
        )
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
          >
            <div className="flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Pending
            </div>
          </Badge>
        )
      case "UNVERIFIED":
        return (
          <Badge
            variant="outline"
            className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700"
          >
            <div className="flex items-center">
              <ShieldQuestion className="h-3 w-3 mr-1" />
              Unverified
            </div>
          </Badge>
        )
      case "REJECTED":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
          >
            <div className="flex items-center">
              <ShieldAlert className="h-3 w-3 mr-1" />
              Rejected
            </div>
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getRoleBadge = (role: RoleType) => {
    switch (role) {
      case "ADMIN":
        return (
          <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400">
            <Shield className="h-3 w-3 mr-1" />
            Admin
          </Badge>
        )
      case "KYC_ADMIN":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400">
            <ShieldCheck className="h-3 w-3 mr-1" />
            KYC Admin
          </Badge>
        )
      case "GROUP_ADMIN":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
            <UserCog className="h-3 w-3 mr-1" />
            Group Admin
          </Badge>
        )
      case "CONTRIBUTION_ADMIN":
        return (
          <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400">
            <UserCheck className="h-3 w-3 mr-1" />
            Contribution Admin
          </Badge>
        )
      case "LOAN_ADMIN":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400">
            <ShieldAlert className="h-3 w-3 mr-1" />
            Loan Admin
          </Badge>
        )
      case "GROUP_MEMBER":
        return (
          <Badge
            variant="outline"
            className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700"
          >
            Group Member
          </Badge>
        )
      default:
        return (
          <Badge
            variant="outline"
            className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700"
          >
            Guest
          </Badge>
        )
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40px]">
              <Checkbox
                checked={selectedMembers.length > 0 && selectedMembers.length === filteredMembers.length}
                onCheckedChange={toggleSelectAll}
                aria-label="Select all members"
              />
            </TableHead>
            <TableHead>Member</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>KYC Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Last Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoadingMembers ? (
            <TableRow>
              <TableCell colSpan={9} className="h-24 text-center">
                <div className="flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              </TableCell>
            </TableRow>
          ) : filteredMembers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="h-24 text-center">
                No members found.
              </TableCell>
            </TableRow>
          ) : (
            filteredMembers.map((member) => (
              <TableRow key={member.id} className="group">
                <TableCell>
                  <Checkbox
                    checked={selectedMembers.includes(member.id)}
                    onCheckedChange={() => toggleSelectMember(member.id)}
                    aria-label={`Select ${member.firstName} ${member.lastName}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={member.avatar} alt={`${member.firstName} ${member.lastName}`} />
                      <AvatarFallback>{member.firstName.charAt(0)}{member.lastName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{member.firstName} {member.lastName}</div>
                      <div className="text-xs text-muted-foreground">{member.memberId}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm">{member.email}</span>
                    <span className="text-xs text-muted-foreground">{member.primaryContact}</span>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(member.status.toLowerCase() as StatusType)}</TableCell>
                <TableCell>{getRoleBadge(member.role as RoleType)}</TableCell>
                <TableCell>{member.kyc?.status ? getKycStatusBadge(member.kyc.status) : getKycStatusBadge("UNVERIFIED")}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-sm">{formatDate(member.joinedDate)}</span>
                    <span className="text-xs text-muted-foreground">{getTimeAgo(member.joinedDate)}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {member.lastActive ? (
                  <div className="flex flex-col">
                    <span className="text-sm">{getTimeAgo(member.lastActive)}</span>
                    <span className="text-xs text-muted-foreground">{formatDateTime(member.lastActive)}</span>
                  </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Never</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[180px]">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleViewDetails(member)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEditMember(member)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Member
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />

                      {member.status === "PENDING" && (
                        <DropdownMenuItem onClick={() => handleApproveUser(member)}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Approve
                        </DropdownMenuItem>
                      )}

                      {member.status === "PENDING" && (
                        <DropdownMenuItem
                          onClick={() => {
                            setActionMember(member)
                            setIsRejectDialogOpen(true)
                          }}
                          className="text-amber-600 dark:text-amber-400"
                        >
                          <UserX className="mr-2 h-4 w-4" />
                          Reject
                        </DropdownMenuItem>
                      )}

                      {member.status !== "BANNED" && (
                        <DropdownMenuItem
                          onClick={() => {
                            setActionMember(member)
                            setIsBanDialogOpen(true)
                          }}
                          className="text-red-600 dark:text-red-400"
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          Ban User
                        </DropdownMenuItem>
                      )}

                      {member.status === "BANNED" && (
                        <DropdownMenuItem onClick={() => handleUnbanUser(member)}>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Unban User
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        onClick={() => {
                          setActionMember(member)
                          setSelectedRole(member.role)
                          setIsRoleDialogOpen(true)
                        }}
                      >
                        <UserCog className="mr-2 h-4 w-4" />
                        Assign Role
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {/* Role Assignment Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>
              Change the role for {actionMember?.firstName} {actionMember?.lastName}. This will modify their permissions in the system.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="role">Select Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                  <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                  <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                  <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                  <SelectItem value="GROUP_MEMBER">Group Member</SelectItem>
                  <SelectItem value="GUEST">Guest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRole} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>Save</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject User Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject User</DialogTitle>
            <DialogDescription>Please provide a reason for rejecting {actionMember?.firstName} {actionMember?.lastName}.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="reason">Rejection Reason</Label>
              <Textarea
                id="reason"
                placeholder="Enter reason for rejection"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleRejectUser}
              disabled={isLoading || !rejectReason.trim()}
              className="bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>Reject User</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban User Dialog */}
      <AlertDialog open={isBanDialogOpen} onOpenChange={setIsBanDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ban User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to ban {actionMember?.firstName} {actionMember?.lastName}? This will prevent them from accessing the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="banReason">Ban Reason</Label>
              <Textarea
                id="banReason"
                placeholder="Enter reason for banning"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBanUser}
              disabled={isLoading || !banReason.trim()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Banning...
                </>
              ) : (
                <>Ban User</>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Member Details</DialogTitle>
            <DialogDescription>
              Detailed information for {actionMember?.firstName} {actionMember?.lastName}
            </DialogDescription>
          </DialogHeader>
          {actionMember && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Member ID</Label>
                  <div className="text-sm">{actionMember.memberId}</div>
                </div>
                <div>
                  <Label>Full Name</Label>
                  <div className="text-sm">{actionMember.firstName} {actionMember.lastName}</div>
                </div>
                <div>
                  <Label>Email</Label>
                  <div className="text-sm">{actionMember.email}</div>
                </div>
                <div>
                  <Label>Primary Contact</Label>
                  <div className="text-sm">{actionMember.primaryContact}</div>
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="mt-1">{getStatusBadge(actionMember.status.toLowerCase() as StatusType)}</div>
                </div>
                <div>
                  <Label>Role</Label>
                  <div className="mt-1">{getRoleBadge(actionMember.role as RoleType)}</div>
                </div>
                <div>
                  <Label>KYC Status</Label>
                  <div className="mt-1">
                    {actionMember.kyc?.status ? getKycStatusBadge(actionMember.kyc.status) : getKycStatusBadge("UNVERIFIED")}
                  </div>
                </div>
                <div>
                  <Label>Joined Date</Label>
                  <div className="text-sm">{formatDate(actionMember.joinedDate)}</div>
                </div>
                <div>
                  <Label>Last Active</Label>
                  <div className="text-sm">
                    {actionMember.lastActive ? getTimeAgo(actionMember.lastActive) : "Never"}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
            <DialogDescription>
              Update information for {actionMember?.firstName} {actionMember?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="firstName">First Name</Label>
                <input
                  id="firstName"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.firstName}
                  onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">Last Name</Label>
                <input
                  id="lastName"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.lastName}
                  onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <input
                  id="email"
                  type="email"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="primaryContact">Primary Contact</Label>
                <input
                  id="primaryContact"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.primaryContact}
                  onChange={(e) => setEditFormData({ ...editFormData, primaryContact: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="residentialAddress">Residential Address</Label>
                <input
                  id="residentialAddress"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.residentialAddress}
                  onChange={(e) => setEditFormData({ ...editFormData, residentialAddress: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nrcPassportNumber">NRC/Passport Number</Label>
                <input
                  id="nrcPassportNumber"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={editFormData.nrcPassportNumber}
                  onChange={(e) => setEditFormData({ ...editFormData, nrcPassportNumber: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateMember} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>Save Changes</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

