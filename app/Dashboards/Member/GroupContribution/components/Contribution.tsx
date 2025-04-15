'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"
import { CalendarIcon, Download, Upload, History, DollarSign, Users, Clock, CheckCircle, Tag, User, Loader2, AlertCircle } from 'lucide-react'
import { DateRange } from "react-day-picker"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toast } from '@/hooks/use-toast'
import { allocateContribution } from '../../../Member/utils/contributionAllocation'
import { MonthlyContributionSettings } from './MonthlyContributionSettings'
import * as XLSX from 'xlsx'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  memberId: string
  joinedDate?: string
}

interface AccountTransaction {
  id: number
  amount: number
  referenceNumber: string
}

interface ApprovedBy {
  firstName: string
  lastName: string
}

interface Goal {
  id: number
  category: string
  targetAmount: number
  endDate: string
}

interface Contribution {
  id: number
  userId: number
  amount: number
  contributionDate: string
  paymentMethod: string
  status: string
  approvedById: number | null
  approvedAt: string | null
  notes: string
  tags: string[]
  nextPaymentDate?: string
  nextPaymentAmount?: number
  user: User
  accountTransaction: AccountTransaction
  approvedBy?: ApprovedBy
  goal?: Goal
  allocation?: number;
  remainingAmount?: number;
  allocations?: {month: string, amount: number}[];
}

interface ImportResult {
  success: boolean
  results: {
    successful: number
    failed: number
    details: Array<{
      success: boolean
      error?: string
      record: any
    }>
  }
}

// Function to process import records by removing userName
const processImportRecords = (rawRecords: any[]): any[] => {
  return rawRecords.map(record => {
    const { userName, ...processedRecord } = record
    return processedRecord
  })
}

function DatePickerWithRange({ date, setDate }: { date: DateRange | undefined; setDate: (date: DateRange | undefined) => void }) {
  return (
    <div className={cn("grid gap-2")}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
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
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default function EnhancedAdminContributionSection() {
  // State hooks - all at the top level
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null)
  const [selectedContributions, setSelectedContributions] = useState<number[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('all')
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: undefined, to: undefined })
  const [amountRange, setAmountRange] = useState([0, 10000000000])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)
  const [nextPaymentDate, setNextPaymentDate] = useState<Date | undefined>(undefined)
  const [nextPaymentAmount, setNextPaymentAmount] = useState("")
  const [bulkAction, setBulkAction] = useState("")
  const [newTag, setNewTag] = useState("")
  const [userProfileVisible, setUserProfileVisible] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [monthlyContribution, setMonthlyContribution] = useState("")
  const [isSettingMonthlyContribution, setIsSettingMonthlyContribution] = useState(false)
  const [currentMonthlyContribution, setCurrentMonthlyContribution] = useState<string | null>(null)
  const [isDownloadingExcel, setIsDownloadingExcel] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [hasPermission, setHasPermission] = useState(false)
  const [isLoadings, setIsLoadings] = useState(true)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  // Context hooks
  const router = useRouter()
  const { userId, isLoaded, isSignedIn } = useAuth()

  // Query hooks
  const { data: users, isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['users-for-template'],
    queryFn: async () => {
      const response = await axios.get('/api/users')
      return response.data
    }
  })

  // Effect hooks
  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      toast({
        title: "Error",
        description: "You must be signed in to view contributions",
        variant: "destructive"
      })
      setShouldRedirect(true)
      return
    }

    const checkPermission = async () => {
      try {
        const response = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "contributions.view"
          })
        })

        if (!response.ok) {
          throw new Error("Failed to check permission")
        }

        const data = await response.json()
        console.log("Permission check response:", data)
        setHasPermission(data.hasPermission)
      } catch (error) {
        console.error("Error checking permission:", error)
        setHasPermission(false)
      } finally {
        setIsLoadings(false)
      }
    }

    checkPermission()
  }, [isLoaded, isSignedIn])

  useEffect(() => {
    if (shouldRedirect) {
      router.push("/sign-in")
    }
  }, [shouldRedirect, router])

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/admin/contributions')
        if (!response.ok) {
          throw new Error('Failed to fetch contributions')
        }
        const data = await response.json()
        console.log('Fetched contributions:', data)
        setContributions(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch contributions')
        console.error('Error fetching contributions:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchContributions()
  }, [])

  useEffect(() => {
    const fetchMonthlyContribution = async () => {
      try {
        const response = await fetch('/api/admin/monthly-contribution')
        if (!response.ok) throw new Error('Failed to fetch monthly contribution')
        const data = await response.json()
        setCurrentMonthlyContribution(data.value)
      } catch (error) {
        console.error('Error fetching monthly contribution:', error)
        toast({
          title: "Error",
          description: "Failed to fetch current monthly contribution",
          variant: "destructive",
        })
      }
    }

    fetchMonthlyContribution()
  }, [])

  const handleApprove = async (id: number) => {
    try {
      // Get the monthly contribution requirement
      const settingsResponse = await fetch('/api/admin/monthly-contribution');
      if (!settingsResponse.ok) {
        throw new Error(`Failed to fetch monthly contribution: ${settingsResponse.statusText}`);
      }
      const settingsData = await settingsResponse.json();
      const monthlyRequirement = parseFloat(settingsData.value);
      console.log('Monthly requirement:', monthlyRequirement);

      // Get the contribution details
      const contributionResponse = await fetch(`/api/contributions/${id}`);
      if (!contributionResponse.ok) {
        throw new Error(`Failed to fetch contribution details: ${contributionResponse.statusText}`);
      }
      const contribution = await contributionResponse.json();
      console.log('Contribution to allocate:', contribution);

      // Get member's last paid month using the new endpoint
      const memberInfoResponse = await fetch(`/api/member-contribution-info/${contribution.userId}`);
      if (!memberInfoResponse.ok) {
        throw new Error(`Failed to fetch member info: ${memberInfoResponse.statusText}`);
      }
      const memberInfo = await memberInfoResponse.json();
      const lastPaidMonth = new Date(memberInfo.lastPaidMonth);
      console.log('Last paid month:', lastPaidMonth);

      // Calculate allocation
      const { allocation, remainingAmount } = allocateContribution(
        contribution.amount,
        monthlyRequirement,
        lastPaidMonth
      );
      console.log('Allocation result:', { allocation, remainingAmount });

      // Update the contribution with allocation
      const updateResponse = await fetch(`/api/contributions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          id, 
          status: 'Approved',
          allocations: allocation.map(a => ({
            month: a.month, // The month is already an ISO string
            amount: a.amount
          })),
          remainingAmount
        }),
      });

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        throw new Error(`Failed to update contribution: ${updateResponse.statusText}. Error: ${errorText}`);
      }

      const updatedContribution = await updateResponse.json();
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ));
      toast({
        title: "Contribution Approved",
        description: `Contribution #${id} has been approved and allocated successfully.`,
      });
    } catch (err) {
      console.error('Error approving contribution:', err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to approve contribution. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (id: number) => {
    try {
      const response = await fetch('/api/admin/contributions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          id, 
          status: 'Rejected'
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to reject contribution')
      }

      const updatedContribution = await response.json()
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ))
      toast({
        title: "Contribution Rejected",
        description: `Contribution #${id} has been rejected.`,
      })
    } catch (err) {
      console.error('Error rejecting contribution:', err)
      toast({
        title: "Error",
        description: "Failed to reject contribution. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleAddNote = async (id: number, note: string) => {
    try {
      const response = await fetch('/api/admin/contributions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          id, 
          notes: note
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update note')
      }

      const updatedContribution = await response.json()
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ))
      toast({
        title: "Note Added",
        description: `Note added to contribution #${id} successfully.`,
      })
    } catch (err) {
      console.error('Error updating note:', err)
      toast({
        title: "Error",
        description: "Failed to add note. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleSetNextPayment = async (id: number) => {
    if (!nextPaymentDate || !nextPaymentAmount) {
      toast({
        title: "Error",
        description: "Please select a date and enter an amount for the next payment.",
        variant: "destructive",
      })
      return;
    }

    try {
      const payload = {
        id,
        nextPaymentDate: nextPaymentDate.toISOString(),
        nextPaymentAmount: parseFloat(nextPaymentAmount)
      };

      console.log('Sending payload:', payload);

      const response = await fetch('/api/admin/contributions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to set next payment');
      }

      const updatedContribution = await response.json();
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ));

      setNextPaymentDate(undefined);
      setNextPaymentAmount("");
      toast({
        title: "Next Payment Set",
        description: `Next payment for contribution #${id} has been set successfully.`,
      })
    } catch (err) {
      console.error('Error setting next payment:', err);
      toast({
        title: "Error",
        description: "Failed to set next payment. Please try again.",
        variant: "destructive",
      })
    }
  };

  const handleAddTag = async (id: number) => {
    if (newTag.trim() === "") return

    try {
      const response = await fetch('/api/admin/contributions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          id,
          tags: [...(contributions.find(c => c.id === id)?.tags || []), newTag.trim()]
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to add tag')
      }

      const updatedContribution = await response.json()
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ))
      setNewTag("")
      toast({
        title: "Tag Added",
        description: `Tag "${newTag.trim()}" added to contribution #${id} successfully.`,
      })
    } catch (err) {
      console.error('Error adding tag:', err)
      toast({
        title: "Error",
        description: "Failed to add tag. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleRemoveTag = async (id: number, tagToRemove: string) => {
    try {
      const response = await fetch('/api/admin/contributions', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          id,
          tags: contributions.find(c => c.id === id)?.tags.filter(tag => tag !== tagToRemove) || []
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to remove tag')
      }

      const updatedContribution = await response.json()
      setContributions(contributions.map(c => 
        c.id === id ? updatedContribution : c
      ))
      toast({
        title: "Tag Removed",
        description: `Tag "${tagToRemove}" removed from contribution #${id} successfully.`,
      })
    } catch (err) {
      console.error('Error removing tag:', err)
      toast({
        title: "Error",
        description: "Failed to remove tag. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleBulkAction = async () => {
    if (bulkAction === 'approve' || bulkAction === 'reject') {
      try {
        const promises = selectedContributions.map(id => 
          fetch('/api/admin/contributions', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              id, 
              status: bulkAction === 'approve' ? 'Approved' : 'Rejected'
            }),
          }).then(res => res.json())
        )

        const updatedContributions = await Promise.all(promises)
        setContributions(contributions.map(c => {
          const updated = updatedContributions.find(u => u.id === c.id)
          return updated || c
        }))
        toast({
          title: "Bulk Action Completed",
          description: `${selectedContributions.length} contributions have been ${bulkAction === 'approve' ? 'approved' : 'rejected'}.`,
        })
      } catch (err) {
        console.error('Error performing bulk action:', err)
        toast({
          title: "Error",
          description: "Failed to perform bulk action. Please try again.",
          variant: "destructive",
        })
      }
    }
    setSelectedContributions([])
    setBulkAction("")
  }

  const handleExport = () => {
    console.log('Exporting contributions:', contributions)
    // Implement export functionality here
    toast({
      title: "Export Initiated",
      description: "The export process has started. You'll be notified when it's complete.",
    })
  }

  const handleBatchUpload = () => {
    console.log('Batch upload initiated')
    // Implement batch upload functionality here
    toast({
      title: "Batch Upload",
      description: "Batch upload functionality is not yet implemented.",
    })
  }

  const handleSetMonthlyContribution = async () => {
    try {
      const response = await fetch('/api/admin/monthly-contribution', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: parseFloat(monthlyContribution) }),
      })

      if (!response.ok) {
        throw new Error('Failed to set monthly contribution')
      }

      const data = await response.json()
      setCurrentMonthlyContribution(monthlyContribution)
      toast({
        title: "Success",
        description: `Monthly contribution has been set to ZMW ${monthlyContribution}`,
      })
      setIsSettingMonthlyContribution(false)
      setMonthlyContribution("")
    } catch (error) {
      console.error('Error setting monthly contribution:', error)
      toast({
        title: "Error",
        description: "Failed to set monthly contribution. Please try again.",
        variant: "destructive",
      })
    }
  }

  const downloadTemplate = async () => {
    try {
      setIsDownloadingExcel(true)
      
      if (isLoadingUsers) {
        toast({
          title: "Loading Users",
          description: "Please wait while we load user data...",
        })
        return
      }

      if (!users || users.length === 0) {
        toast({
          variant: "destructive",
          title: "No Users Available",
          description: "Could not load user data for the template. Please try again.",
        })
        return
      }

      // Fetch existing contributions
      const contributionsResponse = await axios.get('/api/contributions/import-export')
      const existingContributions = contributionsResponse.data || []

      // Create template rows for each user
      const template = users.map((user: User) => {
        const userContribution = existingContributions.find((c: any) => String(c.userId) === String(user.id))
        
        // Format dates to only show the date part (YYYY-MM-DD)
        const formatDate = (dateString: string | null | undefined) => {
          if (!dateString) return ''
          return new Date(dateString).toISOString().split('T')[0]
        }
        
        return {
          id: userContribution?.id || '',
          userId: String(user.id),
          userName: `${user.firstName} ${user.lastName} `,
          amount: userContribution?.amount || '',
          contributionDate: formatDate(userContribution?.contributionDate),
          paymentMethod: userContribution?.paymentMethod || '',
          status: userContribution?.status || 'PENDING',
          notes: userContribution?.notes || '',
          approvedById: userContribution?.approvedById || '',
          approvedAt: formatDate(userContribution?.approvedAt)
        }
      })

      const ws = XLSX.utils.json_to_sheet(template)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Template')
      XLSX.writeFile(wb, 'contribution_import_template.xlsx')

      toast({
        title: "Template Downloaded",
        description: `Template includes ${users.length} users. The userName column is for reference only and will be ignored during import.`,
      })
    } catch (error) {
      console.error('Template download error:', error)
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was an error downloading the template. Please try again.",
      })
    } finally {
      setIsDownloadingExcel(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(true)
      setImportErrors([])

      const fileReader = new FileReader()
      
      const readFileAsync = () => new Promise((resolve, reject) => {
        fileReader.onload = (e) => resolve(e.target?.result)
        fileReader.onerror = (error) => reject(error)
        fileReader.readAsBinaryString(file)
      })

      const data = await readFileAsync()
      
      // Parse XLSX
      const workbook = XLSX.read(data, { type: 'binary' })
      const sheetName = workbook.SheetNames[0]
      const rawRecords = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
      const records = processImportRecords(rawRecords)

      if (!records || records.length === 0) {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "The file appears to be empty. Please check the file and try again.",
        })
        return
      }

      // Send records to the API
      const response = await axios.post('/api/contributions/import-export', { 
        records,
        mode: 'upsert'
      })
      
      const result: ImportResult = response.data

      if (result.success) {
        toast({
          title: "Import Successful",
          description: `Successfully processed ${result.results.successful} records. ${result.results.failed} records failed.`,
        })

        // Show errors if any
        const errors = result.results.details
          .filter(detail => !detail.success)
          .map(detail => `Row ${detail.record.id || 'Unknown'}: ${detail.error}`)
        
        if (errors.length > 0) {
          setImportErrors(errors)
        }
      }
    } catch (error) {
      console.error('Import error:', error)
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: error.response.data.error,
        })
      } else {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "There was an error importing the data. Please check the file format and try again.",
        })
      }
    } finally {
      setIsUploading(false)
      // Reset the input
      event.target.value = ''
    }
  }

  const filteredContributions = contributions.filter(c => 
    (searchTerm === '' || 
     c.userId.toString().includes(searchTerm) || 
     c.amount.toString().includes(searchTerm) ||
     c.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
     c.user.lastName.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter === 'all' || c.status === statusFilter) &&
    (paymentMethodFilter === 'all' || c.paymentMethod === paymentMethodFilter) &&
    (!dateRange?.from || new Date(c.contributionDate) >= dateRange.from) &&
    (!dateRange?.to || new Date(c.contributionDate) <= dateRange.to) &&
    (c.amount >= amountRange[0] && c.amount <= amountRange[1])
  )

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = filteredContributions.slice(indexOfFirstItem, indexOfLastItem)

  const totalPages = Math.ceil(filteredContributions.length / itemsPerPage)

  const statistics = {
    totalContributions: contributions.length,
    totalAmount: contributions
      .filter(c => c.status === 'Approved')
      .reduce((sum, c) => sum + c.amount, 0),
    pendingContributions: contributions.filter(c => c.status === 'Pending').length,
    approvedContributions: contributions.filter(c => c.status === 'Approved').length,
  }

  const chartData = contributions.reduce((acc, contribution) => {
    const date = new Date(contribution.contributionDate).toLocaleDateString()
    if (!acc[date]) {
      acc[date] = { date, totalAmount: 0, count: 0 }
    }
    acc[date].totalAmount += contribution.amount
    acc[date].count += 1
    return acc
  }, {})

  const sortedChartData = Object.values(chartData).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())

  // Early return if loading or no permission
  if (isLoadings) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!hasPermission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don't have permission to view contributions. Please contact your administrator.
          </p>
          <Button onClick={() => router.push("/Dashboards/Member")}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return<SkeletonLoader/>
  }

  if (error) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
   <>
      <div className="container mx-auto p-4 space-y-8">
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={downloadTemplate}
              disabled={isDownloadingExcel || isLoadingUsers}
            >
              {isDownloadingExcel ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Download Excel Template
            </Button>
            <Input
              type="file"
              accept=".xlsx"
              onChange={handleImport}
              disabled={isUploading}
              className="max-w-sm"
            />
            {isUploading && (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Uploading...</span>
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {importErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Import Errors</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4 mt-2">
                {importErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.totalContributions}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">ZMW {statistics.totalAmount.toFixed(2)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Contributions</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.pendingContributions}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved Contributions</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.approvedContributions}</div>
            </CardContent>
          </Card>
        </div>

        

        <Tabs defaultValue="list" className="space-y-4">
          <TabsList>
            <TabsTrigger value="list">Contribution List</TabsTrigger>
            <TabsTrigger value="chart">Contribution Trends</TabsTrigger>
            {/* <TabsTrigger value="monthly">Setup Monthly Contribution</TabsTrigger> */}
          </TabsList>

          <TabsContent value="list" className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex-1 w-full md:w-auto">
                <Input 
                  type="text" 
                  placeholder="Search contributions..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="Airtel ZM">Airtel ZM</SelectItem>
                    <SelectItem value="MTN ZM">MTN ZM</SelectItem>
                    <SelectItem value="Zamtel ZM">Zamtel ZM</SelectItem>
                  </SelectContent>
                </Select>
                <DatePickerWithRange date={dateRange} setDate={setDateRange} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Amount Range</Label>
              <Slider
                min={0}
                max={2000}
                step={100}
                value={amountRange}
                onValueChange={setAmountRange}
              />
              <div className="flex justify-between">
                <span>ZMW {amountRange[0]}</span>
                <span>ZMW {amountRange[1]}</span>
              </div>
            </div>

            {/* <div className="flex justify-between items-center">
              <div className="space-x-2">
                <Select value={bulkAction} onValueChange={setBulkAction}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Bulk Action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approve">Approve Selected</SelectItem>
                    <SelectItem value="reject">Reject Selected</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleBulkAction} disabled={selectedContributions.length === 0 || !bulkAction}>
                  Apply
                </Button>
              </div>
              <div>
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredContributions.length)} of {filteredContributions.length} entries
              </div>
            </div> */}

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {/* <TableHead >
                      ID
                    </TableHead> */}
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.map((contribution) => (
                    <TableRow key={contribution.id}>
                      {/* <TableCell>
                         {contribution?.id}
                      </TableCell> */}
                      <TableCell>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="link"
                                className="p-0 h-auto"
                                onClick={() => {
                                  setSelectedUserId(contribution.userId)
                                  setUserProfileVisible(true)
                                }}
                              >
                                {contribution.user?.firstName} {contribution.user?.lastName}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Click to view user profile</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                        <TableCell>ZMW {contribution.amount.toFixed(2)}</TableCell>
                      <TableCell>{new Date(contribution.contributionDate).toLocaleDateString()}</TableCell>
                      <TableCell>{contribution.paymentMethod}</TableCell>
                      <TableCell>
                        <Badge variant={
                          contribution.status === 'Approved' ? 'success' :
                          contribution.status === 'Pending' ? 'warning' :
                          'destructive'
                        }>
                          {contribution.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {contribution.tags?.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-auto p-0 ml-1"
                                onClick={() => handleRemoveTag(contribution.id, tag)}
                              >
                                &times;
                              </Button>
                            </Badge>
                          ))}
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button size="sm" variant="outline"><Tag className="h-3 w-3" /></Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80">
                              <div className="flex gap-2">
                                <Input
                                  placeholder="Add new tag"
                                  value={newTag}
                                  onChange={(e) => setNewTag(e.target.value)}
                                />
                                <Button onClick={() => handleAddTag(contribution.id)}>Add</Button>
                              </div>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={() => handleApprove(contribution.id)} disabled={contribution.status === 'Approved'}>
                            Approve
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleReject(contribution.id)} disabled={contribution.status === 'Rejected'}>
                            Reject
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline">Set Next Payment</Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Set Next Payment</DialogTitle>
                              </DialogHeader>
                              <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="next-payment-date" className="text-right">
                                    Date
                                  </Label>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant={"outline"}
                                        className={cn(
                                          "w-[280px] justify-start text-left font-normal",
                                          !nextPaymentDate && "text-muted-foreground"
                                        )}
                                      >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {nextPaymentDate ? format(nextPaymentDate, "PPP") : <span>Pick a date</span>}
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                      <CalendarComponent
                                        mode="single"
                                        selected={nextPaymentDate}
                                        onSelect={setNextPaymentDate}
                                        initialFocus
                                      />
                                    </PopoverContent>
                                  </Popover>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <Label htmlFor="next-payment-amount" className="text-right">
                                    Amount
                                  </Label>
                                  <Input
                                    id="next-payment-amount"
                                    type="number"
                                    value={nextPaymentAmount}
                                    onChange={(e) => setNextPaymentAmount(e.target.value)}
                                    className="col-span-3"
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button onClick={() => handleSetNextPayment(contribution.id)}>Set Next Payment</Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end space-x-2">
              <Button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
                Previous
              </Button>
              <Button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="chart">
            <Card>
              <CardHeader>
                <CardTitle>Contribution Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sortedChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                      <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                      <RechartsTooltip />
                      <Line yAxisId="left" type="monotone" dataKey="totalAmount" stroke="#8884d8" name="Total Amount" />
                      <Line yAxisId="right" type="monotone" dataKey="count" stroke="#82ca9d" name="Number of Contributions" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='monthly'>
            {/**Monthly contribution setting */}
            <MonthlyContributionSettings />
            {/**End of Monthly contribution setting */}
          </TabsContent>
        </Tabs>

        <Dialog open={userProfileVisible} onOpenChange={setUserProfileVisible}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>User Profile</DialogTitle>
            </DialogHeader>
            {selectedUserId && (
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <User className="h-12 w-12 text-gray-400" />
                  <div>
                    <h2 className="text-xl font-bold">{contributions.find(c => c.userId === selectedUserId)?.user?.firstName} {contributions.find(c => c.userId === selectedUserId)?.user?.lastName}</h2>
                    <p className="text-sm text-gray500">{contributions.find(c => c.userId === selectedUserId)?.user?.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">User ID</p>
                    <p>{selectedUserId}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Join Date</p>
                    <p>{new Date(contributions.find(c => c.userId === selectedUserId)?.user?.joinedDate || '').toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Contributions</p>
                    <p>ZMW {contributions.filter(c => c.userId === selectedUserId).reduce((sum, c) => sum + c.amount, 0).toFixed(2)}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Contribution History</h3>
                  <ul className="space-y-2">
                    {contributions
                      .filter(c => c.userId === selectedUserId)
                      .map(c => (
                        <li key={c.id} className="flex justify-between items-center">
                          <span>{new Date(c.contributionDate).toLocaleDateString()}</span>
                          <span>ZMW {c.amount.toFixed(2)}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            c.status === 'Approved' ? 'bg-green-100 text-green-800' :
                            c.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {c.status}
                          </span>
                        </li>
                      ))
                    }
                  </ul>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
      </>
  )
}

