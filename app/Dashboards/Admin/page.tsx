"use client"

import { useState, useEffect } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Legend } from 'recharts'
import { ArrowRightIcon, CreditCardIcon, DollarSignIcon, UsersIcon, AlertCircleIcon, CheckCircleIcon, XCircleIcon, PhoneIcon, FolderIcon, TagIcon, ReceiptIcon, HelpCircleIcon, TrendingUpIcon, TrendingDownIcon, ActivityIcon, RefreshCcwIcon, FilterIcon, MapPinIcon, BellIcon, SettingsIcon, LogOutIcon, UserIcon, ChevronDownIcon, MenuIcon, SunIcon, MoonIcon, SearchIcon, PlusIcon, MoreHorizontalIcon, EyeIcon, EditIcon, TrashIcon, CalendarIcon, DownloadIcon, CheckIcon, XIcon, AlertTriangleIcon, MailIcon, LockIcon, UnlockIcon, ShieldIcon, KeyIcon, FileTextIcon, UserCheckIcon } from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { format, subDays, subMonths } from 'date-fns'
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { DateRange } from "react-day-picker"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"


import { Checkbox } from "@/components/ui/checkbox"
import LoanDisbursement from './Components/LoanDisbursement'
import Overview from './Components/Overview'
import Loans from './Components/Loans'
import Users from './Components/Users'
import Analytics from './Components/Analytics'
import Settings from './Components/Settings'
import Reports from './Components/Reports'
import Kyc from './Components/Kyc'
import Dependents from './Components/Dependants'
import Contributions from './Components/Contribution'

// Mock data for loan applications
const loanApplications = [
  { id: 1, name: 'Alice Johnson', amount: 8000, status: 'Pending', date: '2023-05-15', creditRating: 'Good', location: 'New York', type: 'Personal', risk: 'Medium' },
  { id: 2, name: 'Bob Williams', amount: 15000, status: 'Approved', date: '2023-05-14', creditRating: 'Excellent', location: 'Los Angeles', type: 'Business', risk: 'Low' },
  { id: 3, name: 'Carol Davis', amount: 5500, status: 'Rejected', date: '2023-05-13', creditRating: 'Poor', location: 'Chicago', type: 'Education', risk: 'High' },
  { id: 4, name: 'David Miller', amount: 12000, status: 'Pending', date: '2023-05-12', creditRating: 'Fair', location: 'Houston', type: 'Home', risk: 'Medium' },
  { id: 5, name: 'Eva Martinez', amount: 20000, status: 'Approved', date: '2023-05-11', creditRating: 'Good', location: 'Miami', type: 'Business', risk: 'Low' },
];

// Mock data for loan performance
const loanPerformanceData = [
  { month: 'Jan', onTime: 95, late: 5 },
  { month: 'Feb', onTime: 93, late: 7 },
  { month: 'Mar', onTime: 97, late: 3 },
  { month: 'Apr', onTime: 94, late: 6 },
  { month: 'May', onTime: 96, late: 4 },
  { month: 'Jun', onTime: 98, late: 2 },
];

// Mock data for users
const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 10:30', location: 'New York', verificationStatus: 'Verified', twoFAEnabled: true },
  { id: 2, name: 'Bob Williams', email: 'bob@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-14 15:45', location: 'Los Angeles', verificationStatus: 'Pending', twoFAEnabled: false },
  { id: 3, name: 'Carol Davis', email: 'carol@example.com', role: 'Manager', status: 'Inactive', lastLogin: '2023-05-10 09:15', location: 'Chicago', verificationStatus: 'Verified', twoFAEnabled: true },
  { id: 4, name: 'David Miller', email: 'david@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-13 14:20', location: 'Houston', verificationStatus: 'Rejected', twoFAEnabled: false },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 11:00', location: 'Miami', verificationStatus: 'Verified', twoFAEnabled: true },
];

// Mock data for user activity
const userActivityData = [
  { date: '2023-05-10', logins: 120, transactions: 45, support: 5 },
  { date: '2023-05-11', logins: 135, transactions: 52, support: 3 },
  { date: '2023-05-12', logins: 128, transactions: 48, support: 7 },
  { date: '2023-05-13', logins: 142, transactions: 60, support: 4 },
  { date: '2023-05-14', logins: 150, transactions: 55, support: 6 },
  { date: '2023-05-15', logins: 160, transactions: 58, support: 2 },
];

// Mock data for user roles
const userRolesData = [
  { name: 'Admin', value: 15 },
  { name: 'Manager', value: 30 },
  { name: 'User', value: 200 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];


// New mock data for analytics
const monthlyRevenue = [
  { month: 'Jan', revenue: 65000 },
  { month: 'Feb', revenue: 58000 },
  { month: 'Mar', revenue: 72000 },
  { month: 'Apr', revenue: 68000 },
  { month: 'May', revenue: 85000 },
  { month: 'Jun', revenue: 78000 },
]

const userGrowth = [
  { month: 'Jan', users: 1000 },
  { month: 'Feb', users: 1200 },
  { month: 'Mar', users: 1500 },
  { month: 'Apr', users: 1800 },
  { month: 'May', users: 2200 },
  { month: 'Jun', users: 2500 },
]

const loanDistribution = [
  { name: 'Personal', value: 35 },
  { name: 'Business', value: 40 },
  { name: 'Education', value: 15 },
  { name: 'Home', value: 10 },
]

// New mock data for Loan Categories
const loanCategories = [
  { id: 1, name: 'Personal Loan' },
  { id: 2, name: 'Business Loan' },
  { id: 3, name: 'Education Loan' },
  { id: 4, name: 'Home Loan' },
]

// New mock data for Loans
const loans = [
  { id: 1, categoryId: 1, name: 'Quick Cash Loan', amount: 5000, duration: 30, percentage: 5, description: 'Short-term personal loan' },
  { id: 2, categoryId: 2, name: 'SME Growth Loan', amount: 50000, duration: 365, percentage: 12, description: 'Loan for small and medium enterprises' },
  { id: 3, categoryId: 3, name: 'Student Loan', amount: 10000, duration: 1825, percentage: 3, description: 'Low-interest loan for students' },
  { id: 4, categoryId: 4, name: 'Home Mortgage', amount: 200000, duration: 7300, percentage: 8, description: 'Long-term loan for home purchase' },
]

// New mock data for Transactions
const transactions = [
  { id: 1, userId: 1, transactionTypeId: 1, amount: 1000, transactionDate: '2023-06-28 09:15', referenceNumber: 'TRX001' },
  { id: 2, userId: 2, transactionTypeId: 2, amount: 500, transactionDate: '2023-06-27 14:30', referenceNumber: 'TRX002' },
  { id: 3, userId: 3, transactionTypeId: 1, amount: 2000, transactionDate: '2023-06-26 11:45', referenceNumber: 'TRX003' },
  { id: 4, userId: 4, transactionTypeId: 3, amount: 100, transactionDate: '2023-06-25 16:20', referenceNumber: 'TRX004' },
]

// New mock data for Credit Ratings
const creditRatings = [
  { id: 1, userId: 1, ratingLevel: 'Excellent', ratingDate: '2023-06-01', lastUpdated: '2023-06-28' },
  { id: 2, userId: 2, ratingLevel: 'Good', ratingDate: '2023-05-15', lastUpdated: '2023-06-27' },
  { id: 3, userId: 3, ratingLevel: 'Fair', ratingDate: '2023-05-20', lastUpdated: '2023-06-26' },
  { id: 4, userId: 4, ratingLevel: 'Poor', ratingDate: '2023-06-10', lastUpdated: '2023-06-25' },
]

// New mock data for Issues
const issues = [
  { id: 1, userId: 1, issueType: 'Technical', description: 'Unable to upload documents', issueDate: '2023-06-28 10:15' },
  { id: 2, userId: 2, issueType: 'Billing', description: 'Incorrect interest calculation', issueDate: '2023-06-27 14:30' },
  { id: 3, userId: 3, issueType: 'Account', description: 'Need to update contact information', issueDate: '2023-06-26 09:45' },
  { id: 4, userId: 4, issueType: 'Loan', description: 'Question about loan terms', issueDate: '2023-06-25 16:20' },
]

const kycVerifications = [
  { id: 1, name: 'John Doe', email: 'john@example.com', status: 'Pending', riskScore: 35, submittedDate: '2023-05-20', documentType: 'Passport' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'Approved', riskScore: 20, submittedDate: '2023-05-19', documentType: 'Driver\'s License' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'Rejected', riskScore: 75, submittedDate: '2023-05-18', documentType: 'National ID' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', status: 'Pending', riskScore: 45, submittedDate: '2023-05-17', documentType: 'Passport' },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', status: 'Approved', riskScore: 15, submittedDate: '2023-05-16', documentType: 'Driver\'s License' },
];

const kycStatusData = [
  { name: 'Approved', value: 150 },
  { name: 'Pending', value: 50 },
  { name: 'Rejected', value: 20 },
];

const riskDistribution = [
  { name: 'Low Risk', value: 60 },
  { name: 'Medium Risk', value: 30 },
  { name: 'High Risk', value: 10 },
];


export default function Component() {
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [isLoanDetailsOpen, setIsLoanDetailsOpen] = useState(false)
  const [sortColumn, setSortColumn] = useState('date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [amountRange, setAmountRange] = useState([0, 30000])
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedLoans, setSelectedLoans] = useState([])
  const itemsPerPage = 5

  const [selectedUser, setSelectedUser] = useState(null)
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false)
  const [filterRole, setFilterRole] = useState('all')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)

  const [activeTab, setActiveTab] = useState('overview')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // New state for analytics
    const [analyticsDateRange, setAnalyticsDateRange] = useState<DateRange | undefined>({ from: subMonths(new Date(), 6), to: new Date() })
    const [selectedMetric, setSelectedMetric] = useState('revenue')
  
    // New state for settings
    const [emailNotifications, setEmailNotifications] = useState(true)
    const [twoFactorAuth, setTwoFactorAuth] = useState(false)
    const [language, setLanguage] = useState('english')
    const [dataRetentionPeriod, setDataRetentionPeriod] = useState(12)
  
    // New state for reports
    const [selectedReportType, setSelectedReportType] = useState('monthly')
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    //Kyc
    const [kycSearchTerm, setKycSearchTerm] = useState('')
    const [kycFilterStatus, setKycFilterStatus] = useState('all')
    const [kycDateRange, setKycDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() })
    const [selectedKycVerification, setSelectedKycVerification] = useState(null)
    const [isKycDetailsOpen, setIsKycDetailsOpen] = useState(false)


  const handleSort = (column) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const filteredApplications = loanApplications.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterStatus === 'all' || app.status.toLowerCase() === filterStatus.toLowerCase()) &&
    (filterType === 'all' || app.type.toLowerCase() === filterType.toLowerCase()) &&
    app.amount >= amountRange[0] && app.amount <= amountRange[1] &&
    (!dateRange?.from || new Date(app.date) >= dateRange.from) &&
    (!dateRange?.to || new Date(app.date) <= dateRange.to)
  )

  const sortedApplications = [...filteredApplications].sort((a, b) => {
    if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
    if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const paginatedApplications = sortedApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const pageCount = Math.ceil(sortedApplications.length / itemsPerPage)

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage)
  }

  const handleLoanSelection = (loanId) => {
    setSelectedLoans(prev => 
      prev.includes(loanId) 
        ? prev.filter(id => id !== loanId)
        : [...prev, loanId]
    )
  }

  const handleBulkAction = (action) => {
    // Implement bulk action logic here
    console.log(`Bulk ${action} for loans:`, selectedLoans)
    setSelectedLoans([])
  }

  const exportLoansData = () => {
    // Implement export functionality here
    console.log("Exporting loans data...")
  }

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterRole === 'all' || user.role.toLowerCase() === filterRole.toLowerCase()) &&
    (filterStatus === 'all' || user.status.toLowerCase() === filterStatus.toLowerCase())
  )

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
    if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
    return 0
  })

  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleUserSelection = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const exportUserData = () => {
    // Implement export functionality here
    console.log("Exporting user data...")
  }


  
  const handleGenerateReport = () => {
    setIsGeneratingReport(true)
    // Simulating report generation
    setTimeout(() => {
      setIsGeneratingReport(false)
      // Here you would typically trigger a download or display the report
    }, 2000)
  }


  const filteredKycVerifications = kycVerifications.filter(verification => 
    verification.name.toLowerCase().includes(kycSearchTerm.toLowerCase()) &&
    (kycFilterStatus === 'all' || verification.status.toLowerCase() === kycFilterStatus.toLowerCase()) &&
    (!kycDateRange?.from || new Date(verification.submittedDate) >= kycDateRange.from) &&
    (!kycDateRange?.to || new Date(verification.submittedDate) <= kycDateRange.to)
  )
  
  return (
    <TooltipProvider>
      <div className={`flex h-screen bg-background ${isDarkMode ? 'dark' : ''}`}>
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="w-64 border-r bg-card"
            >
             <div className="p-4">
                <h2 className="text-2xl font-bold mb-4">Super Admin</h2>
                <nav>
                  <ul className="space-y-2">
                    <li>
                      <Link href="#" className="flex items-center p-2 rounded-lg hover:bg-accent" onClick={() => setActiveTab('overview')}>
                        <UsersIcon className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link href="#" className="flex items-center p-2 rounded-lg hover:bg-accent" onClick={() => setActiveTab('loans')}>
                        <CreditCardIcon className="mr-2 h-4 w-4" />
                        Loans
                      </Link>
                    </li>
                    <li>
                      <Link href="#" className="flex items-center p-2 rounded-lg hover:bg-accent" onClick={() => setActiveTab('users')}>
                        <UsersIcon className="mr-2 h-4 w-4" />
                        Users
                      </Link>
                    </li>
                    <li>
                      <Link href="#" className="flex items-center p-2  rounded-lg hover:bg-accent" onClick={() => setActiveTab('analytics')}>
                        <ActivityIcon className="mr-2 h-4 w-4" />
                        Analytics
                      </Link>
                    </li>
                    <li>
                      <Link href="#" className="flex items-center p-2 rounded-lg hover:bg-accent" onClick={() => setActiveTab('settings')}>
                        <SettingsIcon className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </li>
                    <li>
                      <Link href="#" className="flex items-center p-2 rounded-lg hover:bg-accent" onClick={() => setActiveTab('reports')}>
                        <FileTextIcon className="mr-2 h-4 w-4" />
                        Reports
                      </Link>
                    </li>
                  </ul>
                </nav>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="border-b bg-card">
            <div className="flex h-16 items-center px-4">
              <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                <MenuIcon className="h-6 w-6" />
              </Button>
              <h1 className="text-2xl font-bold ml-4">Super Admin Dashboard</h1>
              <div className="ml-auto flex items-center space-x-4">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <BellIcon className="h-5 w-5" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium leading-none">Notifications</h4>
                        <p className="text-sm text-muted-foreground">
                          You have 3 unread messages.
                        </p>
                      </div>
                      <div className="grid gap-2">
                        <div className="flex items-start gap-4 rounded-lg p-2 hover:bg-accent">
                          <BellIcon className="mt-1 h-5 w-5" />
                          <div className="grid gap-1">
                            <p className="text-sm font-medium leading-none">New loan application received</p>
                            <p className="text-sm text-muted-foreground">5 minutes ago</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-4 rounded-lg p-2 hover:bg-accent">
                          <BellIcon className="mt-1 h-5 w-5" />
                          <div className="grid gap-1">
                            <p className="text-sm font-medium leading-none">High-risk loan detected</p>
                            <p className="text-sm text-muted-foreground">1 hour ago</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-4 rounded-lg p-2 hover:bg-accent">
                          <BellIcon className="mt-1 h-5 w-5" />
                          <div className="grid gap-1">
                            <p className="text-sm font-medium leading-none">System maintenance scheduled</p>
                            <p className="text-sm text-muted-foreground">2 hours ago</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                <Button variant="ghost" size="icon" onClick={() => setIsDarkMode(!isDarkMode)}>
                  {isDarkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/avatars/01.png" alt="@shadcn" />
                        <AvatarFallback>SC</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">shadcn</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          m@example.com
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <UserIcon className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <SettingsIcon className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <LogOutIcon className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="loans">Loans</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
                <TabsTrigger value="disbursement">Disbursement</TabsTrigger>
                <TabsTrigger value="kyc" className="rounded-md transition-all">KYC</TabsTrigger>
                <TabsTrigger value="dependants">Dependants</TabsTrigger>
                <TabsTrigger value="contributions">Contributions</TabsTrigger>
              </TabsList>
             <Overview/>
              <Loans/>
              <Users/>
              <Analytics/>
              <Settings/>
              <Reports/>
            <Kyc/>
             <LoanDisbursement/>
             <Dependents/>
             <Contributions/>
            </Tabs>
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}