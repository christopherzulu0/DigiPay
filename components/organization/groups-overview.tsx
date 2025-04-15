"use client"

import { useState, useEffect } from "react"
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
import {
  MoreHorizontal,
  Search,
  Users,
  DollarSign,
  Filter,
  Eye,
  Edit,
  MessageSquare,
  Archive,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Download,
  Upload,
  CheckCircle2,
  FileText,
  ArrowUpRight,
  Plus,
  Trash2,
  Star,
  StarOff,
  AlertCircle,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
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
import { toast } from "sonner"
import { Checkbox } from "@/components/ui/checkbox"
import { DataPagination } from "@/components/ui/data-pagination"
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

export function GroupsOverview() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortField, setSortField] = useState("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [viewMode, setViewMode] = useState("table")
  const [selectedGroups, setSelectedGroups] = useState<number[]>([])
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [cooperatives, setCooperatives] = useState<Cooperative[]>([])
  const [totalCooperatives, setTotalCooperatives] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)

  const fetchCooperatives = async () => {
    try {
      setIsLoading(true)
      const token = await getToken()
      const response = await fetch(
        `/api/cooperatives?page=${page}&pageSize=${pageSize}&search=${searchQuery}&status=${statusFilter}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch cooperatives")
      }

      setCooperatives(data.cooperatives)
      setTotalCooperatives(data.total)
      setTotalPages(data.totalPages)
    } catch (error) {
      console.error("Error fetching cooperatives:", error)
      toast.error("Failed to fetch cooperatives")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchCooperatives()
    }
  }, [page, pageSize, searchQuery, statusFilter, user])

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const toggleGroupSelection = (groupId: number) => {
    setSelectedGroups((prev) => (prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]))
  }

  const selectAllGroups = () => {
    if (selectedGroups.length === cooperatives.length) {
      setSelectedGroups([])
    } else {
      setSelectedGroups(cooperatives.map((coop) => coop.id))
    }
  }

  const handleBulkAction = async (action: string) => {
    if (selectedGroups.length === 0) {
      toast.error("No groups selected")
      return
    }

    setIsLoading(true)

    try {
      if (action === "Delete") {
        const token = await getToken()
        for (const groupId of selectedGroups) {
          const response = await fetch(`/api/cooperatives?id=${groupId}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })

          if (!response.ok) {
            throw new Error("Failed to delete cooperative")
          }
        }
        toast.success(`Deleted ${selectedGroups.length} groups`)
      }

      setSelectedGroups([])
      fetchCooperatives()
    } catch (error) {
      console.error(`Error performing ${action} action:`, error)
      toast.error(`Failed to ${action.toLowerCase()} groups`)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteGroup = async (groupId: number) => {
    try {
      setIsLoading(true)
      const token = await getToken()
      console.log("Attempting to delete group with ID:", groupId)
      const response = await fetch(`/api/cooperatives/${groupId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to delete cooperative")
      }

      setIsDeleteDialogOpen(false)
      setGroupToDelete(null)
      
      await fetchCooperatives()
      
      toast.success("Group deleted successfully")
    } catch (error) {
      console.error("Error deleting group:", error)
      toast.error("Failed to delete group: " + (error instanceof Error ? error.message : "Unknown error"))
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async (format: string) => {
    try {
      setIsLoading(true)
      // Implement export functionality based on format
      toast.success(`Exporting data in ${format.toUpperCase()} format`)
      setIsExportDialogOpen(false)
    } catch (error) {
      console.error("Error exporting data:", error)
      toast.error("Failed to export data")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize)
    setPage(1)
  }

  const filteredCooperatives = [...cooperatives].sort((a, b) => {
    const fieldA = a[sortField as keyof Cooperative]
    const fieldB = b[sortField as keyof Cooperative]

      if (typeof fieldA === "string" && typeof fieldB === "string") {
        return sortDirection === "asc" ? fieldA.localeCompare(fieldB) : fieldB.localeCompare(fieldA)
      } else {
        return sortDirection === "asc" ? Number(fieldA) - Number(fieldB) : Number(fieldB) - Number(fieldA)
      }
    })

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Groups Overview</CardTitle>
              <CardDescription>Manage all your DigiPay groups</CardDescription>
            </div>
            <Link href="/super-user/organization/create-group">
              <Button size="sm" className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Create New Group
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search groups..."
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
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>

              <Tabs value={viewMode} onValueChange={setViewMode} className="hidden sm:block">
                <TabsList className="grid w-[120px] grid-cols-2">
                  <TabsTrigger value="table">Table</TabsTrigger>
                  <TabsTrigger value="cards">Cards</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {selectedGroups.length > 0 && (
            <div className="flex items-center justify-between bg-muted p-2 rounded-md">
              <span className="text-sm">{selectedGroups.length} groups selected</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Export")}>
                  <Download className="mr-2 h-3 w-3" />
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Message")}>
                  <MessageSquare className="mr-2 h-3 w-3" />
                  Message
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive">
                      <Trash2 className="mr-2 h-3 w-3" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the selected groups and remove their
                        data from our servers.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleBulkAction("Delete")}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {isLoading ? (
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
                <Button variant="ghost" size="sm" onClick={() => setSelectedGroups([])}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          {viewMode === "table" ? (
            <div className="rounded-md border overflow-hidden">
              <ScrollArea className="max-h-[600px]">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                      <TableHead className="w-[40px]">
                        <Checkbox
                          checked={selectedGroups.length > 0 && selectedGroups.length === cooperatives.length}
                          onCheckedChange={selectAllGroups}
                          aria-label="Select all groups"
                        />
                      </TableHead>
                      <TableHead className="w-[250px]">
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort("name")}>
                          <span>Group Name</span>
                          {sortField === "name" &&
                            (sortDirection === "asc" ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            ))}
                        </div>
                      </TableHead>
                      <TableHead>
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSort("members")}>
                          <Users className="h-4 w-4" />
                          <span>Members</span>
                          {sortField === "members" &&
                            (sortDirection === "asc" ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            ))}
                        </div>
                      </TableHead>
                      <TableHead>
                        <div
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() => handleSort("monthlyContribution")}
                        >
                          <DollarSign className="h-4 w-4" />
                          <span>Monthly Contribution</span>
                          {sortField === "monthlyContribution" &&
                            (sortDirection === "asc" ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            ))}
                        </div>
                      </TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6">
                          <div className="flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : cooperatives.length > 0 ? (
                      cooperatives.map((cooperative) => (
                        <TableRow key={cooperative.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedGroups.includes(cooperative.id)}
                              onCheckedChange={() => toggleGroupSelection(cooperative.id)}
                              aria-label={`Select ${cooperative.name}`}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            <Link href={`/super-user/organization/${cooperative.id}`} className="hover:underline">
                              {cooperative.name}
                            </Link>
                          </TableCell>
                          <TableCell>{cooperative.members.length}</TableCell>
                          <TableCell>K {cooperative.monthlyContribution.toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback>
                                  {cooperative.createdBy.firstName[0]}
                                  {cooperative.createdBy.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm truncate max-w-[100px]">
                                {cooperative.createdBy.firstName} {cooperative.createdBy.lastName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{new Date(cooperative.createdAt).toLocaleDateString()}</TableCell>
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
                                  <Link href={`/super-user/organization/${cooperative.id}`} className="flex w-full items-center">
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Group
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <MessageSquare className="mr-2 h-4 w-4" />
                                  Send Message
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => {
                                    setGroupToDelete(cooperative.id)
                                    setIsDeleteDialogOpen(true)
                                  }}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Group
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6">
                          <div className="flex flex-col items-center justify-center text-muted-foreground">
                            <AlertCircle className="h-12 w-12 mb-2" />
                            <p>No groups found</p>
                            <p className="text-sm">Try adjusting your search or filters</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading ? (
                <div className="col-span-full flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : cooperatives.length > 0 ? (
                cooperatives.map((cooperative) => (
                  <Card key={cooperative.id} className="relative">
                    <div className="absolute top-2 right-2">
                      <Checkbox
                        checked={selectedGroups.includes(cooperative.id)}
                        onCheckedChange={() => toggleGroupSelection(cooperative.id)}
                        aria-label={`Select ${cooperative.name}`}
                      />
                    </div>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1 pr-8">
                          <CardTitle className="text-base">
                            <Link href={`/super-user/organization/${cooperative.id}`} className="hover:underline">
                              {cooperative.name}
                            </Link>
                          </CardTitle>
                          <CardDescription>Created {new Date(cooperative.createdAt).toLocaleDateString()}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Members</p>
                            <p className="text-sm font-medium">{cooperative.members.length}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Monthly Contribution</p>
                            <p className="text-sm font-medium">ZMK {cooperative.monthlyContribution.toLocaleString()}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Max Members</p>
                            <p className="text-sm font-medium">{cooperative.maxMembers}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Min Contribution</p>
                            <p className="text-sm font-medium">ZMK {cooperative.minContribution.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground">Admin:</p>
                          <div className="flex items-center gap-1">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback>
                                {cooperative.createdBy.firstName[0]}
                                {cooperative.createdBy.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs">
                              {cooperative.createdBy.firstName} {cooperative.createdBy.lastName}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between pt-2">
                      <Link href={`/super-user/organization/${cooperative.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="mr-2 h-3 w-3" />
                          View
                        </Button>
                      </Link>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Group
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Send Message
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setGroupToDelete(cooperative.id)
                              setIsDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Group
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <AlertCircle className="h-12 w-12 text-muted-foreground/50 mb-2" />
                  <p>No groups found</p>
                  <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-between gap-4 border-t pt-6">
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-medium">{cooperatives.length}</span> of{" "}
              <span className="font-medium">{totalCooperatives}</span> groups
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Export Group Data</DialogTitle>
                  <DialogDescription>Choose a format to export your group data</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <Button variant="outline" onClick={() => handleExport("csv")}>
                    <FileText className="mr-2 h-4 w-4" />
                    CSV
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("excel")}>
                    <FileText className="mr-2 h-4 w-4" />
                    Excel
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("pdf")}>
                    <FileText className="mr-2 h-4 w-4" />
                    PDF
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("json")}>
                    <FileText className="mr-2 h-4 w-4" />
                    JSON
                  </Button>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
                    Cancel
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Import Data
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Advanced Filters
            </Button>
          </div>
        </CardFooter>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Groups</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCooperatives}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <span>{cooperatives.length} loaded</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cooperatives.reduce((sum, coop) => sum + coop.members.length, 0)}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Across all groups</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Monthly Contributions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              K {cooperatives.reduce((sum, coop) => sum + coop.monthlyContribution, 0).toLocaleString()}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Across all groups</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Loan Interest Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cooperatives.length > 0
                ? (cooperatives.reduce((sum, coop) => sum + coop.loanInterestRate, 0) / cooperatives.length).toFixed(1)
                : 0}
              %
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Average across groups</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Group Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the group and remove all associated data from
              our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteGroup(groupToDelete!)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? (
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

      {/* Pagination */}
      <div className="flex justify-end">
        <DataPagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSize={pageSize}
        />
      </div>
    </div>
  )
}


