"use client"

import * as React from "react"
import { useState } from 'react'
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Check, X, Eye, Search, DollarSign, Users, TrendingUp, ArrowUpRight, Calendar } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Pie, PieChart, Cell, Tooltip, Legend } from "recharts"
import { format } from "date-fns"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

// Mock data for demonstration
const contributions = [
  { id: 1, userId: 1, amount: 100, contributionDate: '2023-11-05', paymentMethod: 'Bank Transfer', status: 'Pending', transactionId: 'TRX001' },
  { id: 2, userId: 2, amount: 200, contributionDate: '2023-11-06', paymentMethod: 'Mobile Money', status: 'Approved', transactionId: 'TRX002', approvalReason: 'Valid transaction' },
  { id: 3, userId: 3, amount: 150, contributionDate: '2023-11-07', paymentMethod: 'Cash', status: 'Rejected', transactionId: 'TRX003', rejectionReason: 'Insufficient funds' },
  { id: 4, userId: 4, amount: 300, contributionDate: '2023-11-08', paymentMethod: 'Bank Transfer', status: 'Pending', transactionId: 'TRX004' },
  { id: 5, userId: 5, amount: 250, contributionDate: '2023-11-09', paymentMethod: 'Mobile Money', status: 'Approved', transactionId: 'TRX005', approvalReason: 'Confirmed payment' },
  // Add more mock data here to demonstrate pagination
  ...Array.from({ length: 50 }, (_, i) => ({
    id: i + 6,
    userId: i + 6,
    amount: Math.floor(Math.random() * 500) + 100,
    contributionDate: new Date(2023, 10, Math.floor(Math.random() * 30) + 1).toISOString().split('T')[0],
    paymentMethod: ['Bank Transfer', 'Mobile Money', 'Cash'][Math.floor(Math.random() * 3)],
    status: ['Pending', 'Approved', 'Rejected'][Math.floor(Math.random() * 3)],
    transactionId: `TRX00${i + 6}`,
  })),
]

const chartData = [
  { name: 'Jan', total: 1500 },
  { name: 'Feb', total: 2300 },
  { name: 'Mar', total: 3200 },
  { name: 'Apr', total: 2800 },
  { name: 'May', total: 3600 },
  { name: 'Jun', total: 4100 },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

function DateRangePicker({ id, selected, onSelect }) {
  return (
    <div className="grid gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant={"outline"}
            className={`w-[300px] justify-start text-left font-normal ${!selected.from && "text-muted-foreground"}`}
          >
            <Calendar className="mr-2 h-4 w-4" />
            {selected.from ? (
              selected.to ? (
                <>
                  {format(selected.from, "LLL dd, y")} -{" "}
                  {format(selected.to, "LLL dd, y")}
                </>
              ) : (
                format(selected.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <CalendarComponent
            initialFocus
            mode="range"
            defaultMonth={selected.from}
            selected={selected}
            onSelect={onSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default function EnhancedContributionManagement() {
  const [selectedContribution, setSelectedContribution] = useState(null)
  const [approvalNote, setApprovalNote] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateRange, setDateRange] = useState({ from: undefined, to: undefined })
  const { toast } = useToast()

  const handleApprove = (id) => {
    console.log(`Approving contribution with id ${id}`)
    toast({
      title: "Contribution Approved",
      description: `Contribution #${id} has been approved.`,
    })
    setApprovalNote('')
    setSelectedContribution(null)
  }

  const handleReject = (id) => {
    console.log(`Rejecting contribution with id ${id}`)
    toast({
      title: "Contribution Rejected",
      description: `Contribution #${id} has been rejected.`,
    })
    setApprovalNote('')
    setSelectedContribution(null)
  }

  const filteredContributions = contributions.filter(contribution =>
    (contribution.userId.toString().includes(searchTerm) ||
     contribution.transactionId.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (!dateRange.from || new Date(contribution.contributionDate) >= dateRange.from) &&
    (!dateRange.to || new Date(contribution.contributionDate) <= dateRange.to)
  )

  const pendingContributions = filteredContributions.filter(c => c.status.toLowerCase() === 'pending')
  const approvedContributions = filteredContributions.filter(c => c.status.toLowerCase() === 'approved')
  const rejectedContributions = filteredContributions.filter(c => c.status.toLowerCase() === 'rejected')

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const statusData = [
    { name: 'Pending', value: pendingContributions.length },
    { name: 'Approved', value: approvedContributions.length },
    { name: 'Rejected', value: rejectedContributions.length },
  ]

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Contribution Management Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Contributions
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$1,000</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Contributors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+2350</div>
            <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12,234</div>
            <p className="text-xs text-muted-foreground">
              +19% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Approval Rate
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-muted-foreground">
              +201 since last hour
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Contribution Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value}`}
                />
                <Bar dataKey="total" fill="#adfa1d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Contribution Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Contribution Management</CardTitle>
          <CardDescription>Review and manage member contributions</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full" onValueChange={setFilterStatus}>
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
              </TabsList>
              <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by User ID or Transaction ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                />
              </div>
            </div>
            <div className="mb-4">
              <Label htmlFor="date-range" className="mb-2 block">Date Range</Label>
              <DateRangePicker
                id="date-range"
                selected={{ from: dateRange.from, to: dateRange.to }}
                onSelect={setDateRange}
              />
            </div>
            <TabsContent value="all">
              <ContributionDataTable
                data={filteredContributions}
                setSelectedContribution={setSelectedContribution}
                getStatusColor={getStatusColor}
              />
            </TabsContent>
            <TabsContent value="pending">
              <ContributionDataTable
                data={pendingContributions}
                setSelectedContribution={setSelectedContribution}
                getStatusColor={getStatusColor}
              />
            </TabsContent>
            <TabsContent value="approved">
              <ContributionDataTable
                data={approvedContributions}
                setSelectedContribution={setSelectedContribution}
                getStatusColor={getStatusColor}
              />
            </TabsContent>
            <TabsContent value="rejected">
              <ContributionDataTable
                data={rejectedContributions}
                setSelectedContribution={setSelectedContribution}
                getStatusColor={getStatusColor}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <ContributionDialog
        selectedContribution={selectedContribution}
        approvalNote={approvalNote}
        setApprovalNote={setApprovalNote}
        handleApprove={handleApprove}
        handleReject={handleReject}
        onClose={() => setSelectedContribution(null)}
      />
    </div>
  )
}

const ContributionDataTable = ({ data, setSelectedContribution, getStatusColor }) => {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  const columns: ColumnDef<typeof data[0]>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => <div className="w-[80px]">{row.getValue("id")}</div>,
    },
    {
      accessorKey: "userId",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            User ID
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => <div className="lowercase">{row.getValue("userId")}</div>,
    },
    {
      accessorKey: "amount",
      header: () => <div className="text-right">Amount</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("amount"))
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount)
        return <div className="text-right font-medium">{formatted}</div>
      },
    },
    {
      accessorKey: "contributionDate",
      header: "Date",
      cell: ({ row }) => <div>{new Date(row.getValue("contributionDate")).toLocaleDateString()}</div>,
    },
    {
      accessorKey: "paymentMethod",
      header: "Payment Method",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <Badge className={getStatusColor(status)}>
            {status}
          </Badge>
        )
      },
    },
    {
      accessorKey: "transactionId",
      header: "Transaction ID",
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const contribution = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(contribution.id.toString())}
              >
                Copy contribution ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSelectedContribution(contribution)}>
                View details
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data,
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

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by transaction ID..."
          value={(table.getColumn("transactionId")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("transactionId")?.setFilterValue(event.target.value)
          }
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
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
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
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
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
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

function ContributionDialog({ selectedContribution, approvalNote, setApprovalNote, handleApprove, handleReject, onClose }) {
  if (!selectedContribution) return null;

  return (
    <Dialog open={!!selectedContribution} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Contribution Details</DialogTitle>
          <DialogDescription>
            {selectedContribution.status === 'Pending' 
              ? 'Review the contribution details before approval or rejection'
              : `This contribution has been ${selectedContribution.status.toLowerCase()}`
            }
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="contribution-id" className="text-right">Contribution ID</Label>
            <Input id="contribution-id" value={selectedContribution.id} readOnly className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="user-id" className="text-right">User ID</Label>
            <Input id="user-id" value={selectedContribution.userId} readOnly className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Amount</Label>
            <Input id="amount" value={selectedContribution.amount} readOnly className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">Date</Label>
            <Input id="date" value={selectedContribution.contributionDate} readOnly className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="payment-method" className="text-right">Payment Method</Label>
            <Input id="payment-method" value={selectedContribution.paymentMethod} readOnly className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="transaction-id" className="text-right">Transaction ID</Label>
            <Input id="transaction-id" value={selectedContribution.transactionId} readOnly className="col-span-3" />
          </div>
          {selectedContribution.status === 'Pending' && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="approval-note" className="text-right">Approval Note</Label>
              <Textarea 
                id="approval-note" 
                placeholder="Enter any notes for approval or rejection"
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
                className="col-span-3"
              />
            </div>
          )}
          {selectedContribution.status === 'Approved' && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="approval-reason" className="text-right">Approval Reason</Label>
              <Input id="approval-reason" value={selectedContribution.approvalReason} readOnly className="col-span-3" />
            </div>
          )}
          {selectedContribution.status === 'Rejected' && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rejection-reason" className="text-right">Rejection Reason</Label>
              <Input id="rejection-reason" value={selectedContribution.rejectionReason} readOnly className="col-span-3" />
            </div>
          )}
        </div>
        <DialogFooter>
          {selectedContribution.status === 'Pending' && (
            <>
              <Button variant="outline" onClick={() => handleReject(selectedContribution.id)}>
                <X className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button onClick={() => handleApprove(selectedContribution.id)}>
                <Check className="mr-2 h-4 w-4" />
                Approve
              </Button>
            </>
          )}
          {selectedContribution.status !== 'Pending' && (
            <Button onClick={onClose}>Close</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}