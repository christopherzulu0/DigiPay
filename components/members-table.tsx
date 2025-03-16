"use client"

import * as React from "react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, Check, X, Ban, MoreVertical, Trash2, Eye, UserCog } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface ApiMember {
  id: string
  role: string
  status: "APPROVED" | "REJECTED" | "PENDING" | "BANNED"
  joinedDate: string
  cooperativeId: number
  user: {
    id: string
    firstName: string
    lastName: string
    email: string
    memberId?: string
  }
}

export type Member = {
  id: string
  email: string
  role: string
  status: "APPROVED" | "REJECTED" | "PENDING" | "BANNED"
  joinedDate: string
  cooperativeId: number
  user: {
    firstName: string
    lastName: string
    email: string
    memberId?: string
  }
}

type MemberActionHandler = (
  e: Event, 
  memberId: string | number, 
  action: 'approve' | 'reject' | 'ban' | 'unban' | 'delete' | 'updateRole',
  role?: string
) => Promise<void>

const createColumns = (handleMemberAction: MemberActionHandler): ColumnDef<Member>[] => [
  {
    accessorKey: "user.memberId",
    header: "Member ID",
    cell: ({ row }) => {
      const user = row.original.user || {};
      return <div className="font-medium">{user?.memberId || `MEM${row.original.id}`}</div>;
    },
  },
  {
    accessorKey: "user.firstName",
    header: "First Name",
    cell: ({ row }) => {
      const user = row.original.user || {};
      return <div>{user?.firstName || 'N/A'}</div>;
    },
  },
  {
    accessorKey: "user.lastName",
    header: "Last Name",
    cell: ({ row }) => {
      const user = row.original.user || {};
      return <div>{user?.lastName || 'N/A'}</div>;
    },
  },
  {
    accessorKey: "user.email",
    header: ({ column }) => {
      return (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const user = row.original.user || {};
      return <div>{user?.email || 'N/A'}</div>;
    },
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => <Badge variant="outline">{(row.getValue("role") as string).replace("_", " ")}</Badge>,
  },
  {
    accessorKey: "joinedDate",
    header: "Join Date",
    cell: ({ row }) => <div>{new Date(row.getValue("joinedDate")).toLocaleDateString()}</div>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as Member["status"]
      return (
        <Badge variant={getBadgeVariant(status)}>
          {status}
        </Badge>
      )
    },
  },
  {
    accessorKey: "kycStatus",
    header: "KYC Status",
    cell: ({ row }) => (
      <Badge variant={row.getValue("kycStatus") === "APPROVED" ? "success" : "default"}>
        {row.getValue("kycStatus") || "PENDING"}
      </Badge>
    ),
  },
  
  {
    id: "actions",
    enableHiding: false,
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => {
      const member = row.original
      const [showDetails, setShowDetails] = React.useState(false)
      const [showEditRole, setShowEditRole] = React.useState(false)
      const [selectedRole, setSelectedRole] = React.useState(member.role)
      const [isUpdating, setIsUpdating] = React.useState(false)

      const handleRoleUpdate = async () => {
        try {
          setIsUpdating(true)
          await handleMemberAction(new Event('click'), member.id, 'updateRole', selectedRole)
          setShowEditRole(false)
        } finally {
          setIsUpdating(false)
        }
      }

      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Dialog open={showDetails} onOpenChange={setShowDetails}>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Eye className="mr-2 h-4 w-4" />
                    View details
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Member Details</DialogTitle>
                    <DialogDescription>
                      Detailed information about the member
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Member ID:</span>
                      <span className="col-span-3">{member.user?.memberId || `MEM${member.id}`}</span>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Name:</span>
                      <span className="col-span-3">{member.user?.firstName} {member.user?.lastName}</span>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Email:</span>
                      <span className="col-span-3">{member.user?.email}</span>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Role:</span>
                      <span className="col-span-3">{member.role}</span>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Status:</span>
                      <span className="col-span-3">
                        <Badge variant={getBadgeVariant(member.status)}>{member.status}</Badge>
                      </span>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Joined:</span>
                      <span className="col-span-3">{new Date(member.joinedDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showEditRole} onOpenChange={setShowEditRole}>
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <UserCog className="mr-2 h-4 w-4" />
                    Edit role
                  </DropdownMenuItem>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Member Role</DialogTitle>
                    <DialogDescription>
                      Change the role of {member.user?.firstName} {member.user?.lastName}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <span className="font-medium">Role:</span>
                      <div className="col-span-3">
                        <Select value={selectedRole} onValueChange={setSelectedRole}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GROUP_MEMBER">Group Member</SelectItem>
                            <SelectItem value="KYC_ADMIN">Kyc Admin</SelectItem>
                            <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                            <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                            <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowEditRole(false)} disabled={isUpdating}>
                      Cancel
                    </Button>
                    <Button onClick={handleRoleUpdate} disabled={isUpdating}>
                      {isUpdating ? (
                        <>
                          <span className="mr-2">Saving...</span>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        </>
                      ) : (
                        'Save changes'
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {member.status === "PENDING" && (
                <>
                  <DropdownMenuItem onClick={() => handleMemberAction(new Event('click'), member.id, 'approve')}>
                    <Check className="mr-2 h-4 w-4" />
                    Approve Member
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleMemberAction(new Event('click'), member.id, 'reject')} className="text-red-600">
                    <X className="mr-2 h-4 w-4" />
                    Reject Member
                  </DropdownMenuItem>
                </>
              )}
              {member.status === "APPROVED" && (
                <DropdownMenuItem onClick={() => handleMemberAction(new Event('click'), member.id, 'ban')} className="text-red-600">
                  <Ban className="mr-2 h-4 w-4" />
                  Ban Member
                </DropdownMenuItem>
              )}
              {member.status === "BANNED" && (
                <>
                  <DropdownMenuItem onClick={() => handleMemberAction(new Event('click'), member.id, 'unban')} className="text-green-600">
                    <Check className="mr-2 h-4 w-4" />
                    Unban Member
                  </DropdownMenuItem>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Member
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the
                          member and remove their data from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleMemberAction(new Event('click'), member.id, 'delete')}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
              {member.status === "REJECTED" && (
                <DropdownMenuItem onClick={() => handleMemberAction(new Event('click'), member.id, 'approve')}>
                  <Check className="mr-2 h-4 w-4" />
                  Approve Member
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
  },
]

interface MembersTableProps {
  filter?: "all" | "active" | "pending"
  searchTerm?: string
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

export function MembersTable({ filter, searchTerm }: MembersTableProps) {
  const { data: members = [], error: queryError, refetch, isLoading } = useQuery<Member[]>({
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
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to fetch members")
      }
      const data = await response.json() as ApiMember[]
      
      // Transform the data to match our Member type
      return data.map((item) => ({
        id: item.id,
        email: item.user?.email || '',
        role: item.role || 'MEMBER',
        status: item.status || 'PENDING',
        joinedDate: item.joinedDate || new Date().toISOString(),
        cooperativeId: item.cooperativeId,
        user: {
          firstName: item.user?.firstName || '',
          lastName: item.user?.lastName || '',
          email: item.user?.email || '',
          memberId: item.user?.memberId || `MEM${item.id}`
        }
      }))
    },
  })

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [emailFilter, setEmailFilter] = React.useState("")

  const handleMemberAction = async (
    e: Event,
    memberId: number | string, 
    action: 'approve' | 'reject' | 'ban' | 'unban' | 'delete' | 'updateRole',
    role?: string
  ) => {
    try {
      const endpoint = action === 'updateRole'
        ? `/api/cooperative/members/${memberId}/role`
        : `/api/cooperative/members-list/${memberId}/${action}`

      console.log(`Making ${action} request to ${endpoint}`, { role })

      const response = await fetch(endpoint, {
        method: action === 'updateRole' ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: action === 'updateRole' 
          ? JSON.stringify({ role })
          : undefined
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${action} member`)
      }

      // Refresh the data
      await refetch()
      
      // Show success toast with formatted role name
      const formattedRole = role?.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ')

      toast.success(
        action === 'updateRole'
          ? `Member role updated to ${formattedRole}`
          : `Member has been ${action === 'delete' ? 'deleted' : action + 'ed'} successfully`
      )
    } catch (error) {
      console.error('Error in handleMemberAction:', error)
      toast.error(error instanceof Error ? error.message : `Failed to ${action} member`)
    }
  }

  // 3. useMemo for filtered data
  const filteredData = React.useMemo(() => {
    if (!members || !Array.isArray(members)) {
      console.log('No members data available')
      return []
    }
    
    let filtered = members.filter((member: Member) => {
      if (!member || !member.user) {
        console.warn('Invalid member in filter:', member)
        return false
      }
      return true
    })

    // Apply status filter
    if (filter && filter !== "all") {
      filtered = filtered.filter((member: Member) => 
        filter === "active" ? member.status === "APPROVED" : member.status === "PENDING"
      )
    }

    // Apply email filter
    if (emailFilter) {
      const searchLower = emailFilter.toLowerCase()
      filtered = filtered.filter((member: Member) => 
        member.user.email.toLowerCase().includes(searchLower)
      )
    }

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter((member: Member) => {
        try {
          const { firstName, lastName, email, memberId } = member.user
          return (
            (firstName || '').toLowerCase().includes(searchLower) ||
            (lastName || '').toLowerCase().includes(searchLower) ||
            (email || '').toLowerCase().includes(searchLower) ||
            (memberId || '').toLowerCase().includes(searchLower)
          )
        } catch (error) {
          console.error('Error in search filter:', error, member)
          return false
        }
      })
    }

    return filtered
  }, [filter, searchTerm, emailFilter, members])

  // Create columns with the handleMemberAction function
  const columns = React.useMemo(
    () => createColumns(handleMemberAction),
    [handleMemberAction]
  )

  // 4. Initialize table
  const table = useReactTable({
    data: filteredData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  if (isLoading) {
    return <div>Loading...</div>
  }


  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by email..."
          value={emailFilter}
          onChange={(event) => setEmailFilter(event.target.value)}
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s)
          selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

