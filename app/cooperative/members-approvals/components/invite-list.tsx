"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import {
  CheckCircle,
  XCircle,
  Search,
  Users,
  UserCheck,
  Clock,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Mail,
  Phone,
  MapPin,
  User,
  Cake,
} from "lucide-react"
import { Member } from "../types/member"


export default function InviteList() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMembers, setSelectedMembers] = useState<number[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [kycFilter, setKycFilter] = useState("ALL")
  const itemsPerPage = 5
  const [members, setMembers] = useState<Member[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState<number | null>(null)

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setIsLoading(true)
        const response = await fetch("/api/cooperative/member-requests", {
          method: "GET",
          credentials: "include",
        })

        if (!response.ok) {
          throw new Error("Failed to fetch members")
        }

        const data = await response.json()
        setMembers(data)
      } catch (error) {
        console.error("Error fetching members:", error)
        setError("Failed to load members")
      } finally {
        setIsLoading(false)
      }
    }

    fetchMembers()
  }, [])

  const filteredMembers = members.filter((member) => {
    if (!member?.user) return false

    const firstName = member.user.firstName || ""
    const lastName = member.user.lastName || ""
    const email = member.user.email || ""

    const matchesSearch =
      firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "ALL" || member.status === statusFilter
    const matchesKyc = kycFilter === "ALL" || member.kycStatus === kycFilter

    return matchesSearch && matchesStatus && matchesKyc
  })

  const paginatedMembers = filteredMembers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage)

  const stats = {
    total: members.length,
    approved: members.filter((m) => m.status === "APPROVED").length,
    pending: members.filter((m) => m.status === "PENDING").length,
    kycVerified: members.filter((m) => m.kycStatus === "APPROVED").length,
  }

  const handleSelectAll = () => {
    if (selectedMembers.length === paginatedMembers.length) {
      setSelectedMembers([])
    } else {
      setSelectedMembers(paginatedMembers.map((m) => m.id))
    }
  }

  const handleSelectMember = (memberId: number) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(selectedMembers.filter((id) => id !== memberId))
    } else {
      setSelectedMembers([...selectedMembers, memberId])
    }
  }

  const handleStatusUpdate = async (memberId: number, newStatus: string) => {
    try {
      setIsUpdating(memberId)
      const response = await fetch(`/api/cooperative/member-requests/${memberId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        throw new Error("Failed to update member status")
      }

      const updatedMember = await response.json()
      setMembers(members.map((member) => (member.id === memberId ? updatedMember : member)))

      toast.success(`Member ${newStatus.toLowerCase()} successfully`)
    } catch (error) {
      console.error("Error updating member status:", error)
      toast.error("Failed to update member status")
    } finally {
      setIsUpdating(null)
    }
  }

  const MemberDetailsDialog = ({ member }: { member: Member }) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Member Details</DialogTitle>
          <DialogDescription>Complete member information and KYC status</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="flex items-start space-x-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback>
                {member.user.firstName[0]}
                {member.user.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h3 className="text-xl font-semibold">
                {member.user.firstName} {member.user.lastName}
              </h3>
              <div className="text-sm text-muted-foreground">
                Member since {new Date(member.joinedDate).toLocaleDateString()}
              </div>
              <Badge
                className={`mt-2 ${
                  member.status === "APPROVED"
                    ? "bg-green-500"
                    : member.status === "PENDING"
                      ? "bg-yellow-500"
                      : "bg-red-500"
                } text-white`}
              >
                {member.status}
              </Badge>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Personal Information</h4>
                <div className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{member.user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>Member ID: {member.user.memberId}</span>
                  </div>
                  {member.user.nrcPassportNumber && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">NRC/Passport:</span>
                      <span>{member.user.nrcPassportNumber}</span>
                    </div>
                  )}
                  {member.user.gender && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Gender:</span>
                      <span>{member.user.gender}</span>
                    </div>
                  )}
                  {member.user.dob && (
                    <div className="flex items-center gap-2">
                      <Cake className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(member.user.dob).toLocaleDateString()}</span>
                    </div>
                  )}
                  {member.user.primaryContact && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{member.user.primaryContact}</span>
                    </div>
                  )}
                  {member.user.residentialAddress && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{member.user.residentialAddress}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">KYC Status</h4>
                <Progress value={member.kycProgress} className="h-2" />
                <p className="text-sm text-muted-foreground mt-1">{member.kycProgress}% Complete</p>
              </div>

              {member.user.kyc && (
                <div className="space-y-2">
                  <div>
                    <Badge
                      className={`
                        ${member.kycStatus === "APPROVED" ? "bg-green-500" : ""}
                        ${member.kycStatus === "PENDING" ? "bg-yellow-500" : ""}
                        ${member.kycStatus === "REJECTED" ? "bg-red-500" : ""}
                        text-white
                      `}
                    >
                      {member.kycStatus}
                    </Badge>
                  </div>
                  {member.user.kyc.verifiedDate && (
                    <div>
                      <span className="font-medium">Verified: </span>
                      <span>{new Date(member.user.kyc.verifiedDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  {member.user.kyc.idType && (
                    <div>
                      <span className="font-medium">ID Type: </span>
                      <span>{member.user.kyc.idType}</span>
                    </div>
                  )}
                  {member.user.kyc.employmentStatus && (
                    <div>
                      <span className="font-medium">Employment: </span>
                      <span>{member.user.kyc.employmentStatus}</span>
                    </div>
                  )}
                  {member.user.kyc.annualIncome && (
                    <div>
                      <span className="font-medium">Annual Income: </span>
                      <span>ZMK {member.user.kyc.annualIncome.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Try Again
        </Button>
      </div>
    )
  }

 

  return (
    <div className="w-full space-y-6 p-8 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">KYC Verified</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.kycVerified}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Card */}
      <Card className="hover:shadow-lg transition-shadow duration-300">
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Member Invites</CardTitle>
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              {/* Search and Filters */}
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search members..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={kycFilter} onValueChange={setKycFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by KYC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All KYC Status</SelectItem>
                  <SelectItem value="VERIFIED">Verified</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Bulk Actions */}
          {selectedMembers.length > 0 && (
            <div className="flex items-center gap-2 mt-4 p-2 bg-muted/50 rounded-lg">
              <span className="text-sm font-medium">{selectedMembers.length} selected</span>
              <Button 
              variant="outline" size="sm" className="ml-auto">
                Approve Selected
              </Button>
              <Button variant="outline" size="sm" className="text-destructive">
                Reject Selected
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedMembers.length === paginatedMembers.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Joined Date</TableHead>
                  <TableHead>Member Status</TableHead>
                  <TableHead>KYC Progress</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMembers.map((member) => (
                  <TableRow key={member.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <Checkbox
                        checked={selectedMembers.includes(member.id)}
                        onCheckedChange={() => handleSelectMember(member.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {member.user.firstName[0]}
                            {member.user.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">
                            {member.user.firstName} {member.user.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">{member.user.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {new Date(member.joinedDate).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`
                          ${member.status === "APPROVED" ? "bg-green-500" : ""}
                          ${member.status === "PENDING" ? "bg-yellow-500" : ""}
                          ${member.status === "REJECTED" ? "bg-red-500" : ""}
                          text-white
                        `}
                      >
                        {member.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Progress value={member.kycProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground">{member.kycProgress}% Complete</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className={`h-8 w-8 p-0 hover:scale-105 transition-transform ${
                            member.status === "APPROVED"
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:border-green-500 hover:text-green-500"
                          }`}
                          disabled={member.status === "APPROVED" || isUpdating === member.id}
                          onClick={() => handleStatusUpdate(member.id, "APPROVED")}
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span className="sr-only">Approve</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className={`h-8 w-8 p-0 hover:scale-105 transition-transform ${
                            member.status === "REJECTED"
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:border-red-500 hover:text-red-500"
                          }`}
                          disabled={member.status === "REJECTED" || isUpdating === member.id}
                          onClick={() => handleStatusUpdate(member.id, "REJECTED")}
                        >
                          <XCircle className="h-4 w-4" />
                          <span className="sr-only">Reject</span>
                        </Button>
                        <MemberDetailsDialog member={member} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredMembers.length)} of {filteredMembers.length} members
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

