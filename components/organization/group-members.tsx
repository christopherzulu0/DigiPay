"use client"

import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { useAuth } from "@clerk/nextjs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  MoreHorizontal,
  Search,
  UserPlus,
  Filter,
  Download,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  CreditCard,
  Shield,
  XCircle,
  Loader2,
} from "lucide-react"
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { useQuery, useQueryClient } from "@tanstack/react-query"

interface Member {
  id: number
  userId: number
  cooperativeId: number
  role: "MEMBER" | "GROUP_ADMIN" | "CONTRIBUTION_ADMIN" | "LOAN_ADMIN" | "KYC_ADMIN"
  status: "PENDING" | "APPROVED" | "REJECTED"
  joinedDate: string
  isBanned: boolean
  bannedAt: string | null
  bannedBy: number | null
  cooperativeUser: {
    id: number
    firstName: string
    lastName: string
    email: string
  }
  user: {
    id: number
    firstName: string
    lastName: string
    email: string
  }
  cooperative: {
    id: number
    name: string
  }
  bannedByUser: {
    id: number
    firstName: string
    lastName: string
    email: string
  } | null
}

interface GroupMembersProps {
  id: string
}

interface MemberStats {
  totalMembers: number
  activeMembers: number
  newThisMonth: number
  averageContribution: number
}

interface MemberGrowthData {
  month: string
  members: number
}

export function GroupMembers({ id }: GroupMembersProps) {
  const { getToken } = useAuth()
  const queryClient = useQueryClient()
  const [members, setMembers] = useState<Member[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  const [selectedMembers, setSelectedMembers] = useState<number[]>([])
  const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false)
  const [isRemoveMemberDialogOpen, setIsRemoveMemberDialogOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<number | null>(null)
  const [newMemberData, setNewMemberData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "MEMBER",
  })
  const [stats, setStats] = useState<MemberStats | null>(null)
  const [memberGrowthData, setMemberGrowthData] = useState<MemberGrowthData[]>([])
  const { toast } = useToast()

  const { data: membersData = [], isLoading: isMembersLoading } = useQuery({
    queryKey: ['members', id],
    queryFn: async () => {
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${id}/members`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }

      return response.json()
    },
  })

  const { data, isLoading: isStatsLoading } = useQuery({
    queryKey: ['stats', id],
    queryFn: async () => {
      const [statsResponse, growthResponse] = await Promise.all([
        fetch(`/api/cooperative/members/statistics?cooperativeId=${id}`),
        fetch(`/api/cooperative/members/growth?cooperativeId=${id}`)
      ])
      const statsData = await statsResponse.json()
      const growthData = await growthResponse.json()
      return { statsData, growthData }
    }
  })

  useEffect(() => {
    if (membersData && membersData.length > 0) {
      setMembers(membersData)
    }
  }, [membersData])

  useEffect(() => {
    if (data) {
      setStats(data.statsData as MemberStats | null)
      setMemberGrowthData(Array.isArray(data.growthData) ? data.growthData : [])
    }
  }, [data])

  const validMemberGrowthData = memberGrowthData || [];

  const filteredMembers = members.filter(
    (member) =>
      (member.cooperativeUser.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.cooperativeUser.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.cooperativeUser.email.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (statusFilter === "all" || member.status === statusFilter) &&
      (roleFilter === "all" || member.role === roleFilter),
  )

  const handleAddMember = async () => {
    if (!newMemberData.name || !newMemberData.email) {
      toast({
        title: "Name",
        description: "Name and email are required",
        duration: 300
      })
      return
    }

    setIsLoading(true)
    try {
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${id}/members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newMemberData),
      })

      if (!response.ok) {
        throw new Error("Failed to add member")
      }

      toast({
        title: "Invitation sent",
        description: `The invitation has been sent to ${newMemberData.email}`,
        duration: 3000,
      })

      queryClient.invalidateQueries({ queryKey: ['members', id] })
      setIsAddMemberDialogOpen(false)
      setNewMemberData({
        name: "",
        email: "",
        phone: "",
        role: "MEMBER",
      })
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to create role.",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveMember = async () => {
    if (!memberToRemove) return

    setIsLoading(true)
    try {
      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${id}/members/${memberToRemove}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to remove member")
      }

      const memberName = members.find((m) => m.id === memberToRemove)?.cooperativeUser.firstName

      toast({
        title: "Member",
        description: `${memberName} has been removed from the group`,
        duration: 300
      })

      queryClient.invalidateQueries({ queryKey: ['members', id] })
      setIsRemoveMemberDialogOpen(false)
      setMemberToRemove(null)
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to remove member",
        variant: "destructive",
        duration: 3000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const toggleMemberSelection = (memberId: number) => {
    setSelectedMembers((prev) => (prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]))
  }

  const selectAllMembers = () => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([])
    } else {
      setSelectedMembers(filteredMembers.map((member) => member.id))
    }
  }

  const handleBulkAction = (action: string) => {
    if (selectedMembers.length === 0) {
      toast({
        title: "Selection Required",
        description: "No members selected",
        duration: 300
      })

      return
    }

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      toast({
        description: `${action} applied to ${selectedMembers.length} members`,
        duration: 300
      })
      setSelectedMembers([])
      setIsLoading(false)
    }, 1500)
  }

  const getKycStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800"
          >
            Verified
          </Badge>
        )
      case "pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800"
          >
            Pending
          </Badge>
        )
      case "unverified":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
          >
            Unverified
          </Badge>
        )
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  if (isMembersLoading || isStatsLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Member Growth</CardTitle>
              <CardDescription>Total members over time</CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[200px] w-full" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Member Statistics</CardTitle>
              <CardDescription>Key metrics about group members</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Group Members</CardTitle>
              <CardDescription>Manage members of this group</CardDescription>
            </div>
            <Dialog open={isAddMemberDialogOpen} onOpenChange={setIsAddMemberDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Member</DialogTitle>
                  <DialogDescription>
                    Invite a new member to join this group. They will receive an email invitation.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter full name"
                      value={newMemberData.name}
                      onChange={(e) => setNewMemberData({ ...newMemberData, name: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email address"
                      value={newMemberData.email}
                      onChange={(e) => setNewMemberData({ ...newMemberData, email: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number (Optional)</Label>
                    <Input
                      id="phone"
                      placeholder="Enter phone number"
                      value={newMemberData.phone}
                      onChange={(e) => setNewMemberData({ ...newMemberData, phone: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={newMemberData.role}
                      onValueChange={(value) => setNewMemberData({ ...newMemberData, role: value })}
                    >
                      <SelectTrigger id="role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MEMBER">Member</SelectItem>
                        <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                        <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                        <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                        <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddMemberDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddMember} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>Add Member</>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search members..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                    <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                    <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                    <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                    <SelectItem value="MEMBER">Member</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {selectedMembers.length > 0 && (
              <div className="flex items-center justify-between bg-muted p-2 rounded-md">
                <span className="text-sm">{selectedMembers.length} members selected</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleBulkAction("Message")}>
                    <Mail className="mr-2 h-3 w-3" />
                    Message
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleBulkAction("Export")}>
                    <Download className="mr-2 h-3 w-3" />
                    Export
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-destructive">
                        <XCircle className="mr-2 h-3 w-3" />
                        Remove
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove {selectedMembers.length} members from the group. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleBulkAction("Remove")}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Removing...
                            </>
                          ) : (
                            <>Remove</>
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedMembers([])}>
                    Clear
                  </Button>
                </div>
              </div>
            )}

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={selectedMembers.length > 0 && selectedMembers.length === filteredMembers.length}
                        onCheckedChange={selectAllMembers}
                        aria-label="Select all members"
                      />
                    </TableHead>
                    <TableHead>Member</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Joined Date</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedMembers.includes(member.id)}
                          onCheckedChange={() => toggleMemberSelection(member.id)}
                          aria-label={`Select ${member.cooperativeUser.firstName}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage 
                              src={`https://avatar.vercel.sh/${member.cooperativeUser.email}`} 
                              alt={`${member.cooperativeUser.firstName} ${member.cooperativeUser.lastName}`} 
                            />
                            <AvatarFallback>
                              {member.cooperativeUser.firstName[0]}
                              {member.cooperativeUser.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">
                              {member.cooperativeUser.firstName} {member.cooperativeUser.lastName}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-xs flex items-center">
                            <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                            {member.cooperativeUser.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                          <span className="text-sm">{new Date(member.joinedDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {member.role === "MEMBER" ? (
                            "Member"
                          ) : (
                            <span className="flex items-center">
                              <Shield className="h-3 w-3 mr-1 text-blue-500" />
                              {member.role.replace("_", " ")}
                            </span>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            member.status === "APPROVED" 
                              ? "default" 
                              : member.status === "PENDING"
                              ? "secondary"
                              : "destructive"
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
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" />
                              Send Message
                            </DropdownMenuItem>
                            {member.role === "MEMBER" && (
                              <DropdownMenuItem>
                                <Shield className="mr-2 h-4 w-4" />
                                Make Admin
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setMemberToRemove(member.id)
                                setIsRemoveMemberDialogOpen(true)
                              }}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Remove Member
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-medium">{filteredMembers.length}</span> of{" "}
              <span className="font-medium">{members.length}</span> members
            </p>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export Members
            </Button>
          </CardFooter>
        </Card>

        {/* Remove Member Dialog */}
        <AlertDialog open={isRemoveMemberDialogOpen} onOpenChange={setIsRemoveMemberDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove the member from the group. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleRemoveMember}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>Remove</>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Member Growth</CardTitle>
            <CardDescription>Total members over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={validMemberGrowthData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="members" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Member Statistics</CardTitle>
            <CardDescription>Key metrics about group members</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Members</p>
              <p className="text-2xl font-bold">{stats?.totalMembers || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Active Members</p>
              <p className="text-2xl font-bold">{stats?.activeMembers || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">New This Month</p>
              <p className="text-2xl font-bold">{stats?.newThisMonth || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Avg. Contribution</p>
              <p className="text-2xl font-bold">ZMW {stats?.averageContribution?.toLocaleString() || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Group Members</CardTitle>
            <CardDescription>Manage members of this group</CardDescription>
          </div>
          <Dialog open={isAddMemberDialogOpen} onOpenChange={setIsAddMemberDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <UserPlus className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Member</DialogTitle>
                <DialogDescription>
                  Invite a new member to join this group. They will receive an email invitation.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter full name"
                    value={newMemberData.name}
                    onChange={(e) => setNewMemberData({ ...newMemberData, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    value={newMemberData.email}
                    onChange={(e) => setNewMemberData({ ...newMemberData, email: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone Number (Optional)</Label>
                  <Input
                    id="phone"
                    placeholder="Enter phone number"
                    value={newMemberData.phone}
                    onChange={(e) => setNewMemberData({ ...newMemberData, phone: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={newMemberData.role}
                    onValueChange={(value) => setNewMemberData({ ...newMemberData, role: value })}
                  >
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">Member</SelectItem>
                      <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                      <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                      <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                      <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddMemberDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddMember} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>Add Member</>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search members..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                  <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                  <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                  <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                  <SelectItem value="MEMBER">Member</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {selectedMembers.length > 0 && (
            <div className="flex items-center justify-between bg-muted p-2 rounded-md">
              <span className="text-sm">{selectedMembers.length} members selected</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Message")}>
                  <Mail className="mr-2 h-3 w-3" />
                  Message
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Export")}>
                  <Download className="mr-2 h-3 w-3" />
                  Export
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive">
                      <XCircle className="mr-2 h-3 w-3" />
                      Remove
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove {selectedMembers.length} members from the group. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleBulkAction("Remove")}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Removing...
                          </>
                        ) : (
                          <>Remove</>
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button variant="ghost" size="sm" onClick={() => setSelectedMembers([])}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox
                      checked={selectedMembers.length > 0 && selectedMembers.length === filteredMembers.length}
                      onCheckedChange={selectAllMembers}
                      aria-label="Select all members"
                    />
                  </TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Joined Date</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedMembers.includes(member.id)}
                        onCheckedChange={() => toggleMemberSelection(member.id)}
                        aria-label={`Select ${member.cooperativeUser.firstName}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage 
                            src={`https://avatar.vercel.sh/${member.cooperativeUser.email}`} 
                            alt={`${member.cooperativeUser.firstName} ${member.cooperativeUser.lastName}`} 
                          />
                          <AvatarFallback>
                            {member.cooperativeUser.firstName[0]}
                            {member.cooperativeUser.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {member.cooperativeUser.firstName} {member.cooperativeUser.lastName}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-xs flex items-center">
                          <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                          {member.cooperativeUser.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-muted-foreground" />
                        <span className="text-sm">{new Date(member.joinedDate).toLocaleDateString()}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {member.role === "MEMBER" ? (
                          "Member"
                        ) : (
                          <span className="flex items-center">
                            <Shield className="h-3 w-3 mr-1 text-blue-500" />
                            {member.role.replace("_", " ")}
                          </span>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          member.status === "APPROVED" 
                            ? "default" 
                            : member.status === "PENDING"
                            ? "secondary"
                            : "destructive"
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
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Mail className="mr-2 h-4 w-4" />
                            Send Message
                          </DropdownMenuItem>
                          {member.role === "MEMBER" && (
                            <DropdownMenuItem>
                              <Shield className="mr-2 h-4 w-4" />
                              Make Admin
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setMemberToRemove(member.id)
                              setIsRemoveMemberDialogOpen(true)
                            }}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Remove Member
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredMembers.length}</span> of{" "}
            <span className="font-medium">{members.length}</span> members
          </p>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export Members
          </Button>
        </CardFooter>
      </Card>

      {/* Remove Member Dialog */}
      <AlertDialog open={isRemoveMemberDialogOpen} onOpenChange={setIsRemoveMemberDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the member from the group. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                <>Remove</>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}



