'use client'

import React,{ useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, CreditCard, DollarSign, HelpCircle, Home, Plus, Settings, User, Moon, Sun, Send, Paperclip, ChevronDown, Users, Briefcase,  Bell, Download, FileText, TrendingUp, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, MoreHorizontal, BadgeCheck, PlusIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { Switch } from "@/components/ui/switch"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table'

import Loans from './components/Loans'
import Overview from './components/Overview'
import Payments from './components/Payments'
import LoanApply from './components/LoanApply'
import Profile from './components/Profile'
import Dependants from './components/Dependants'
import Accounts from './components/Accounts'
import CreditScore from './components/CreditScore'
import Contributions from './components/Contributions'
import Sidebar from './components/Sidebar'
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import Kyc from './components/Kyc'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'


// Mock data (same as before)
const mockUserData = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  nrcPassportNumber: "123456789",
  residentialAddress: "123 Main St, Anytown, USA",
  gender: "Male",
  dob: "1990-01-01",
  primaryContact: "+1 (555) 123-4567",
  email: "john.doe@example.com",
  joinedDate: "2023-01-01",
  status: "Active",
  role: "Member",
  avatar: "/placeholder.svg?height=40&width=40",
}

const mockLoans = [
  { id: 1, categoryId: 1, name: "Personal Loan", amount: 5000, remainingBalance: 3500, nextPayment: "2024-03-15", status: "Active", interestRate: 5.5, duration: 24 },
  { id: 2, categoryId: 2, name: "Business Loan", amount: 10000, remainingBalance: 8000, nextPayment: "2024-03-20", status: "Active", interestRate: 6.0, duration: 36 },
  { id: 3, categoryId: 3, name: "Home Improvement Loan", amount: 15000, remainingBalance: 12000, nextPayment: "2024-04-01", status: "Pending Approval", interestRate: 4.5, duration: 48 },
]



const mockNotifications = [
  { id: 1, message: "Your next payment for Personal Loan is due in 3 days", type: "warning" },
  { id: 2, message: "New loan offer: Up to $20,000 at 4.5% APR", type: "info" },
  { id: 3, message: "Your Home Improvement Loan application is under review", type: "info" },
]


interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  table: any;
}

function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})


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
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}


export default function ImprovedLoanDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [darkMode, setDarkMode] = useState(false)
  const [userStatus, setUserStatus] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Add dark mode effect back
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Calculate total loan amount from mock data
  const totalLoanAmount = mockLoans.reduce((sum, loan) => sum + loan.amount, 0)

  useEffect(() => {
    const checkUserStatus = async () => {
      if (session?.user?.id) {
        try {
          const response = await fetch(`/api/users/${session.user.id}`);
          const data = await response.json();
          
          setUserStatus(data.status);
          
          if (data.status === 'PENDING') {
            router.push('/pending-approval');
          }
        } catch (error) {
          console.error('Error fetching user status:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (status === 'authenticated') {
      checkUserStatus();
    } else if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [session, status, router]);

  // Show loading state while checking status
  if (isLoading || status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If user is not pending, show the dashboard
  if (userStatus && userStatus !== 'PENDING') {
    return (
      <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
        {/* Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-auto bg-gray-100 dark:bg-gray-900">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold dark:text-white">Welcome back, {mockUserData.firstName}!</h1>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Bell className="h-4 w-4" />
                    <span className="sr-only">Notifications</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[300px]">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {mockNotifications.map((notification) => (
                    <DropdownMenuItem key={notification.id}>
                      <span className={`mr-2 h-2 w-2 rounded-full ${notification.type === 'warning' ? 'bg-yellow-400' : 'bg-blue-400'}`} />
                      {notification.message}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
                  <PlusIcon className="h-4 w-4 text-muted-foreground" onClick={() => setActiveTab("contributions")}/>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">ZMK {totalLoanAmount.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">
                    Across {mockLoans.length} active contributions
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Next Contribution Payment</CardTitle>
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">ZMK 500.00</div>
                  <p className="text-xs text-muted-foreground">
                    Due on March 15, 2024
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
                  {/* <CreditScore className="h-4 w-4 text-muted-foreground" /> */}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">720</div>
                  <p className="text-xs text-muted-foreground">
                    Good - Last updated 7 days ago
                  
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tabs for different sections */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <Overview />
              <Loans />
              <Payments />
              <LoanApply />
              <Profile />
              <Kyc/>
              <Dependants />
              <Accounts />
              <CreditScore />
              <Contributions />
            </Tabs>
          </div>
        </main>

        {/* Chatbot */}
        {/* <div className="fixed bottom-4 right-4 w-80">
          <Card>
            <CardHeader>
              <CardTitle>Loan Assistant</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px] w-full pr-4">
                {chatMessages.map((message, index) => (
                  <div key={index} className={`mb-2 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                    <span className={`inline-block p-2 rounded-lg ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      {message.content}
                    </span>
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
            <CardFooter>
              <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex w-full items-center space-x-2">
                <Input
                  type="text"
                  placeholder="Ask about your loans..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <Button type="submit" size="icon">
                  <Send className="h-4 w-4" />
                  <span className="sr-only">Send</span>
                </Button>
              </form>
            </CardFooter>
          </Card>
        </div> */}
      </div>
    );
  }

  // This will only show briefly while redirecting
  return null;
}



   