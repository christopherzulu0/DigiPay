"use client"

import React from "react"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { subDays, format, isAfter } from "date-fns"
import {
  AlertCircle,
  CheckCircle,
  Check,
  Eye,
  UserCheck,
  X,
  FileText,
  Loader2,
  User,
  Briefcase,
  CreditCard,
  Mail,
  Hash,
  DollarSign,
  Filter,
  Search,
  RefreshCw,
  ArrowUpDown,
  Info,
  Download,
  FileSpreadsheet,
  Calendar,
  BarChart3,
  PieChart,
  Settings,
  Bell,
  MessageSquare,
  Trash,
  CheckSquare,
  AtSign,
  Clock,
  Sliders,
  Plus,
  Sparkles,
  DownloadCloud,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"
import type { DateRange } from "react-day-picker"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"
import axios from "axios"
import type { jsPDF } from 'jspdf'
import 'jspdf-autotable'

// Define color constants for consistent styling
const COLORS = {
  // KYC Status Colors
  APPROVED: "#22C55E", // Green
  PENDING: "#F59E0B", // Amber
  REJECTED: "#EF4444", // Red

  // Risk Level Colors
  "Low Risk": "#22C55E", // Green
  "Medium Risk": "#F59E0B", // Amber
  "High Risk": "#EF4444", // Red
}

// Type definitions for better type safety
interface KycUser {
  firstName: string
  lastName: string
  email: string
  memberId: string
}

interface KycNote {
  id: string
  content: string
  createdAt: string
  createdBy: string
}

interface KycData {
  id: number
  user: KycUser
  status: "PENDING" | "APPROVED" | "REJECTED"
  idType: string
  idNumber: string
  idImage: string
  employmentStatus: string
  annualIncome: number
  createdAt: string
  payslips: string[]
  bankStatements: string[]
  riskScore?: number
  notes?: KycNote[]
  verificationProgress?: number
  employerName?: string
  employmentDuration?: string
  additionalIncomeSources?: string[]
}

// Fake risk score calculation (in reality this would come from your API)
const calculateRiskScore = (kyc: KycData): number => {
  // This is a simplified example - in reality, you'd have a more complex algorithm
  let score = 50 // Start at neutral

  // Higher income = lower risk
  if (kyc.annualIncome > 100000) score -= 20
  else if (kyc.annualIncome > 50000) score -= 10

  // More documents = lower risk
  if (kyc.payslips.length > 2) score -= 5
  if (kyc.bankStatements.length > 2) score -= 5

  // Pending status means risk is still unknown
  if (kyc.status === "PENDING") score += 10

  // Limit score to 0-100 range
  return Math.max(0, Math.min(100, score))
}

// Get risk level from score
const getRiskLevel = (score: number): "Low Risk" | "Medium Risk" | "High Risk" => {
  if (score < 40) return "Low Risk"
  if (score < 70) return "Medium Risk"
  return "High Risk"
}

// Calculate KYC progress based on filled fields
const calculateProgress = (kyc: KycData): number => {
  const requiredFields = [
    kyc.idType,
    kyc.idNumber,
    kyc.idImage,
    kyc.employmentStatus,
    kyc.annualIncome,
  ];

  const optionalFields = [
    kyc.employerName,
    kyc.employmentDuration,
    kyc.additionalIncomeSources,
    kyc.payslips?.length > 0,
    kyc.bankStatements?.length > 0,
  ];

  // Required fields count double in the progress calculation
  const totalFields = (requiredFields.length * 2) + optionalFields.length;
  const filledRequiredFields = requiredFields.filter(field => field !== null && field !== undefined && field !== '').length * 2;
  const filledOptionalFields = optionalFields.filter(Boolean).length;

  return Math.round(((filledRequiredFields + filledOptionalFields) / totalFields) * 100);
};

export default function KycDashboard() {
  const { toast } = useToast()

  // State management
  const [kycSearchTerm, setKycSearchTerm] = useState("")
  const [kycFilterStatus, setKycFilterStatus] = useState("all")
  const [kycFilterRisk, setKycFilterRisk] = useState("all")
  const [kycDateRange, setKycDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [selectedKyc, setSelectedKyc] = useState<KycData | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [kycVerifications, setKycVerifications] = useState<KycData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("personal")
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [newNote, setNewNote] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof KycData | "userName" | "riskScore"
    direction: "asc" | "desc"
  }>({
    key: "createdAt",
    direction: "desc",
  })
  const [selectedVerifications, setSelectedVerifications] = useState<number[]>([])
  const [isBatchActionOpen, setIsBatchActionOpen] = useState(false)
  const [batchAction, setBatchAction] = useState<"APPROVED" | "REJECTED" | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")
  const [dashboardView, setDashboardView] = useState("cards")
  const [isAiAnalysisOpen, setIsAiAnalysisOpen] = useState(false)
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([
    { id: 1, message: "New KYC verification submitted", time: "10 minutes ago", read: false },
    { id: 2, message: "Verification approved by admin", time: "1 hour ago", read: false },
    { id: 3, message: "KYC policy updated", time: "2 days ago", read: true },
  ])
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  // Derived state for KYC status distribution
  const kycStatusData = useMemo(() => {
    const statusCounts = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
    }

    kycVerifications.forEach((kyc) => {
      statusCounts[kyc.status]++
    })

    return [
      { name: "PENDING", value: statusCounts.PENDING },
      { name: "APPROVED", value: statusCounts.APPROVED },
      { name: "REJECTED", value: statusCounts.REJECTED },
    ]
  }, [kycVerifications])

  // Derived state for KYC risk distribution
  const kycRiskData = useMemo(() => {
    const riskCounts = {
      "Low Risk": 0,
      "Medium Risk": 0,
      "High Risk": 0,
    }

    kycVerifications.forEach((kyc) => {
      const score = kyc.riskScore || calculateRiskScore(kyc)
      const riskLevel = getRiskLevel(score)
      riskCounts[riskLevel]++
    })

    return [
      { name: "Low Risk", value: riskCounts["Low Risk"] },
      { name: "Medium Risk", value: riskCounts["Medium Risk"] },
      { name: "High Risk", value: riskCounts["High Risk"] },
    ]
  }, [kycVerifications])

  // Weekly trend data
  const weeklyTrendData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), i)
      return {
        date,
        dateString: format(date, "EEE"),
        count: 0,
      }
    }).reverse()

    kycVerifications.forEach((kyc) => {
      const kycDate = new Date(kyc.createdAt)
      const dayIndex = last7Days.findIndex((day) => format(day.date, "yyyy-MM-dd") === format(kycDate, "yyyy-MM-dd"))
      if (dayIndex >= 0) {
        last7Days[dayIndex].count++
      }
    })

    return last7Days
  }, [kycVerifications])

  // Helper function to render info items in the details view
  const renderInfoItem = (icon: React.ReactNode, label: string, value: string | undefined) => (
    <div className="flex items-center space-x-3">
      <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-full flex items-center justify-center">{icon}</div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold">{value || "N/A"}</p>
      </div>
    </div>
  )

  // Helper function to render document links
  const renderDocumentLinks = (documents: string[], type: string) => (
    <div className="space-y-2">
      {documents && documents.length > 0 ? (
        documents.map((url, index) => (
          <a
            key={index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center p-2 bg-muted rounded-md hover:bg-muted/80 transition-colors"
          >
            <FileText className="h-5 w-5 mr-2 text-primary" />
            <span className="text-sm font-medium">
              {type} {index + 1}
            </span>
          </a>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">No {type.toLowerCase()} uploaded</p>
      )}
    </div>
  )

  // Initialize KYC data with risk scores and verification progress
  const enhanceKycData = useCallback((data: KycData[]): KycData[] => {
    return data.map((kyc) => ({
      ...kyc,
      riskScore: calculateRiskScore(kyc),
      verificationProgress: calculateProgress(kyc),
      notes: kyc.notes || [],
    }))
  }, [])

  // Fetch KYC data
  const fetchKycData = async (showRefreshIndicator = false) => {
    try {
      if (showRefreshIndicator) {
        setIsRefreshing(true)
      } else {
        setIsLoading(true)
      }
      setError(null)

      // In a real application, this would be a fetch from your API
      const response = await axios.get("/api/kyc")
      const enhancedData = enhanceKycData(response.data)
      setKycVerifications(enhancedData)
    } catch (error: any) {
      console.error("Error fetching KYC data:", error)
      setError(error.message || "Failed to fetch KYC data")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  // Initial data fetch
  useEffect(() => {
    fetchKycData()
  }, [enhanceKycData])

  // Apply filters and sorting to KYC verifications
  const filteredAndSortedKycVerifications = useMemo(() => {
    // First apply filters
    const result = kycVerifications.filter((verification) => {
      const matchesSearch =
        verification.user.firstName.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
        verification.user.lastName.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
        verification.user.email.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
        verification.user.memberId.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
        verification.idNumber.toLowerCase().includes(kycSearchTerm.toLowerCase())

      const matchesStatus =
        kycFilterStatus === "all" || verification.status.toLowerCase() === kycFilterStatus.toLowerCase()

      const matchesRisk = kycFilterRisk === "all" || getRiskLevel(verification.riskScore || 50) === kycFilterRisk

      const matchesDateRange =
        (!kycDateRange?.from || isAfter(new Date(verification.createdAt), kycDateRange.from)) &&
        (!kycDateRange?.to || isAfter(kycDateRange.to, new Date(verification.createdAt)))

      return matchesSearch && matchesStatus && matchesRisk && matchesDateRange
    })

    // Then apply sorting
    return result.sort((a, b) => {
      if (sortConfig.key === "userName") {
        const nameA = `${a.user.firstName} ${a.user.lastName}`.toLowerCase()
        const nameB = `${b.user.firstName} ${b.user.lastName}`.toLowerCase()
        return sortConfig.direction === "asc" ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA)
      }

      if (sortConfig.key === "riskScore") {
        const scoreA = a.riskScore || calculateRiskScore(a)
        const scoreB = b.riskScore || calculateRiskScore(b)
        return sortConfig.direction === "asc" ? scoreA - scoreB : scoreB - scoreA
      }

      const valueA = a[sortConfig.key]
      const valueB = b[sortConfig.key]

      if (typeof valueA === "string" && typeof valueB === "string") {
        return sortConfig.direction === "asc" ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA)
      }

      // For dates
      if (sortConfig.key === "createdAt") {
        return sortConfig.direction === "asc"
          ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }

      // For numbers
      if (typeof valueA === "number" && typeof valueB === "number") {
        return sortConfig.direction === "asc" ? valueA - valueB : valueB - valueA
      }

      return 0
    })
  }, [kycVerifications, kycSearchTerm, kycFilterStatus, kycDateRange, sortConfig, kycFilterRisk])

  // Handle sorting when a column header is clicked
  const handleSort = (key: keyof KycData | "userName" | "riskScore") => {
    setSortConfig((prevConfig) => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === "asc" ? "desc" : "asc",
    }))
  }

  // Handle checking/unchecking a verification
  const handleCheckVerification = (id: number) => {
    setSelectedVerifications((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id)
      } else {
        return [...prev, id]
      }
    })
  }

  // Handle checking/unchecking all verifications
  const handleCheckAllVerifications = () => {
    if (selectedVerifications.length === filteredAndSortedKycVerifications.length) {
      setSelectedVerifications([])
    } else {
      setSelectedVerifications(filteredAndSortedKycVerifications.map((v) => v.id))
    }
  }

  // Handle batch action
  const handleBatchAction = async () => {
    if (!batchAction || selectedVerifications.length === 0) return

    try {
      setActionLoading(batchAction)

      // In a real app, you'd make an API call to update multiple items
      // await axios.post('/api/kyc/batch', { ids: selectedVerifications, status: batchAction })

      // Update local state
      setKycVerifications((prev) =>
        prev.map((kyc) => (selectedVerifications.includes(kyc.id) ? { ...kyc, status: batchAction } : kyc)),
      )

      toast({
        title: "Batch Update Successful",
        description: `${selectedVerifications.length} verifications ${batchAction.toLowerCase()} successfully`,
      })

      setSelectedVerifications([])
      setIsBatchActionOpen(false)
      setBatchAction(null)
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Batch Update Failed",
        description: error.message || "An error occurred during batch update",
      })
    } finally {
      setActionLoading(null)
    }
  }

  // Handle viewing KYC details
  const handleViewDetails = (kyc: KycData) => {
    setSelectedKyc(kyc)
    setIsDetailsOpen(true)
  }

  // Handle updating KYC status (approve/reject)
  const handleUpdateStatus = async (id: number, status: "APPROVED" | "REJECTED") => {
    try {
      setActionLoading(status);

      const response = await fetch('/api/kyc', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update KYC status');
      }

      // Update local state only after successful API call
      setKycVerifications(prevKycs => 
        prevKycs.map(kyc => 
          kyc.id === id ? { ...kyc, status: status } : kyc
        )
      );

      toast({
        title: "Status Updated",
        description: `KYC verification ${status.toLowerCase()} successfully`,
      });

      setIsDetailsOpen(false);

    } catch (error: any) {
      // Show error toast without logging to console
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "You don't have permission to perform this action. Please contact your administrator.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  // Add a note to a KYC verification
  const handleAddNote = () => {
    if (!selectedKyc || !newNote.trim()) return

    const note: KycNote = {
      id: Date.now().toString(),
      content: newNote.trim(),
      createdAt: new Date().toISOString(),
      createdBy: "Admin User",
    }

    // Update the selected KYC with the new note
    const updatedKyc = {
      ...selectedKyc,
      notes: [...(selectedKyc.notes || []), note],
    }

    setSelectedKyc(updatedKyc)

    // Update the KYC in the main list
    setKycVerifications((prev) => prev.map((kyc) => (kyc.id === selectedKyc.id ? updatedKyc : kyc)))

    setNewNote("")

    toast({
      title: "Note Added",
      description: "Your note has been added successfully",
    })
  }

  // Delete a note
  const handleDeleteNote = (noteId: string) => {
    if (!selectedKyc) return

    // Filter out the note to delete
    const updatedNotes = selectedKyc.notes?.filter((note) => note.id !== noteId) || []

    // Update the selected KYC
    const updatedKyc = {
      ...selectedKyc,
      notes: updatedNotes,
    }

    setSelectedKyc(updatedKyc)

    // Update the KYC in the main list
    setKycVerifications((prev) => prev.map((kyc) => (kyc.id === selectedKyc.id ? updatedKyc : kyc)))

    toast({
      title: "Note Deleted",
      description: "The note has been removed",
    })
  }

  // Handle refreshing the KYC data
  const handleRefresh = () => {
    fetchKycData(true)
  }

  // Export KYC data
  const handleExport = () => {
    try {
      // Get the data to export (either filtered or all)
      const exportCheckbox = document.getElementById("current-filter") as HTMLInputElement;
      const dataToExport = exportCheckbox?.checked 
        ? filteredAndSortedKycVerifications 
        : kycVerifications;

      // Transform data for export
      const exportData = dataToExport.map(kyc => ({
        "Member ID": kyc.user.memberId,
        "First Name": kyc.user.firstName,
        "Last Name": kyc.user.lastName,
        "Email": kyc.user.email,
        "Status": kyc.status,
        "Risk Level": getRiskLevel(kyc.riskScore || 50),
        "Risk Score": kyc.riskScore,
        "ID Type": kyc.idType,
        "ID Number": kyc.idNumber,
        "Employment Status": kyc.employmentStatus,
        "Annual Income": kyc.annualIncome,
        "Verification Progress": kyc.verificationProgress + "%",
        "Submission Date": new Date(kyc.createdAt).toLocaleDateString(),
      }));

      if (exportFormat === "csv") {
        // Create CSV content
        const headers = Object.keys(exportData[0]);
        const csvContent = [
          headers.join(","),
          ...exportData.map(row => 
            headers.map(header => 
              JSON.stringify(row[header as keyof typeof row] || "")
            ).join(",")
          )
        ].join("\n");

        // Create and download the file
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `kyc_export_${format(new Date(), "yyyy-MM-dd")}.csv`;
        link.click();
      } 
      else if (exportFormat === "xlsx") {
        import('xlsx').then(XLSX => {
          const worksheet = XLSX.utils.json_to_sheet(exportData);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, "KYC Data");
          XLSX.writeFile(workbook, `kyc_export_${format(new Date(), "yyyy-MM-dd")}.xlsx`);
        });
      }
      else if (exportFormat === "pdf") {
        Promise.all([
          import('jspdf'),
          import('jspdf-autotable')
        ]).then(([{ default: JsPDF }, { default: autoTable }]) => {
          const doc = new JsPDF();
            
          // Add title
          doc.setFontSize(16);
          doc.text("KYC Verification Export", 14, 15);
          doc.setFontSize(10);
          doc.text(`Generated on ${format(new Date(), "yyyy-MM-dd")}`, 14, 22);

          // Add table using the plugin
          autoTable(doc, {
            head: [Object.keys(exportData[0])],
            body: exportData.map(Object.values),
            startY: 30,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [51, 51, 51] },
          });

          // Save the PDF
          doc.save(`kyc_export_${format(new Date(), "yyyy-MM-dd")}.pdf`);
        });
      }

      toast({
        title: "Export Complete",
        description: `Your data has been exported in ${exportFormat.toUpperCase()} format.`,
      });

      setIsExportOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: error.message || "Failed to export data. Please try again.",
      });
    }
  }

  // Run AI analysis
  const runAiAnalysis = () => {
    setAiAnalysisLoading(true)

    // Simulate AI analysis (in a real app, this would call an API)
    setTimeout(() => {
      toast({
        title: "AI Analysis Complete",
        description: "The analysis has identified potential areas for improvement.",
      })
      setAiAnalysisLoading(false)
    }, 2000)
  }

  // Mark all notifications as read
  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    toast({
      title: "Notifications Cleared",
      description: "All notifications have been marked as read",
    })
  }

  // Reset all filters
  const handleResetFilters = () => {
    setKycSearchTerm("")
    setKycFilterStatus("all")
    setKycFilterRisk("all")
    setKycDateRange({
      from: subDays(new Date(), 30),
      to: new Date(),
    })
  }

  // Calculate pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredAndSortedKycVerifications.slice(startIndex, endIndex)
  }, [filteredAndSortedKycVerifications, currentPage, pageSize])

  const totalPages = Math.ceil(filteredAndSortedKycVerifications.length / pageSize)

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [kycSearchTerm, kycFilterStatus, kycFilterRisk, kycDateRange])

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8 min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading KYC dashboard...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <div className="flex justify-center mt-4">
          <Button onClick={() => fetchKycData()} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-primary/10 via-primary/5 to-background p-6 rounded-xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70 flex items-center">
            Know Your Customer (KYC)
           
          </h1>
          <p className="text-muted-foreground mt-1">Manage and verify customer identities</p>
        </div>
        
      </div>

      {/* Dashboard Summary Statistics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-l-4 border-l-primary hover:shadow-md transition-all duration-200 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 group-hover:bg-primary/5 transition-colors">
            <CardTitle className="text-sm font-medium">Total Verifications</CardTitle>
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <UserCheck className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kycVerifications.length}</div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-muted-foreground">
                {kycVerifications.filter((v) => v.status === "PENDING").length} pending
              </p>
              <Badge variant="outline" className="text-xs">
                {new Date().toLocaleDateString()}
              </Badge>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
              <div className="h-full bg-primary" style={{ width: `${kycVerifications.length > 0 ? 100 : 0}%` }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-l-4 border-l-amber-500 hover:shadow-md transition-all duration-200 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 group-hover:bg-amber-500/5 transition-colors">
            <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
            <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kycVerifications.filter((v) => v.status === "PENDING").length}</div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-muted-foreground">
                {kycVerifications.length > 0
                  ? `${Math.round((kycVerifications.filter((v) => v.status === "PENDING").length / kycVerifications.length) * 100)}% of total`
                  : "0% of total"}
              </p>
              <Badge
                variant={kycVerifications.filter((v) => v.status === "PENDING").length > 0 ? "default" : "outline"}
                className="text-xs"
              >
                Requires attention
              </Badge>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
              <div
                className="h-full bg-amber-500"
                style={{
                  width: `${
                    kycVerifications.length > 0
                      ? (kycVerifications.filter((v) => v.status === "PENDING").length / kycVerifications.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-l-4 border-l-green-500 hover:shadow-md transition-all duration-200 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 group-hover:bg-green-500/5 transition-colors">
            <CardTitle className="text-sm font-medium">Approved Verifications</CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kycVerifications.filter((v) => v.status === "APPROVED").length}</div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-muted-foreground">
                {kycVerifications.length > 0
                  ? `${Math.round((kycVerifications.filter((v) => v.status === "APPROVED").length / kycVerifications.length) * 100)}% of total`
                  : "0% of total"}
              </p>
              <Badge variant="success" className="text-xs">
                Verified
              </Badge>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
              <div
                className="h-full bg-green-500"
                style={{
                  width: `${
                    kycVerifications.length > 0
                      ? (kycVerifications.filter((v) => v.status === "APPROVED").length / kycVerifications.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-l-4 border-l-red-500 hover:shadow-md transition-all duration-200 group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 group-hover:bg-red-500/5 transition-colors">
            <CardTitle className="text-sm font-medium">Rejected Verifications</CardTitle>
            <div className="h-8 w-8 rounded-full bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
              <X className="h-4 w-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kycVerifications.filter((v) => v.status === "REJECTED").length}</div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-muted-foreground">
                {kycVerifications.length > 0
                  ? `${Math.round((kycVerifications.filter((v) => v.status === "REJECTED").length / kycVerifications.length) * 100)}% of total`
                  : "0% of total"}
              </p>
              <Badge variant="destructive" className="text-xs">
                Not verified
              </Badge>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
              <div
                className="h-full bg-red-500"
                style={{
                  width: `${
                    kycVerifications.length > 0
                      ? (kycVerifications.filter((v) => v.status === "REJECTED").length / kycVerifications.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KYC Analytics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-all duration-200">
          <CardHeader className="border-b bg-muted/30">
            <CardTitle className="flex items-center">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                <BarChart3 className="h-4 w-4 text-primary" />
              </div>
              Weekly KYC Submissions
            </CardTitle>
            <CardDescription>Trend of verification submissions over the past week</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[200px] flex items-end space-x-2">
              {weeklyTrendData.map((day) => (
                <div key={day.dateString} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-muted hover:bg-muted/80 transition-colors rounded-t-lg relative group cursor-pointer"
                    style={{
                      height: `${(day.count / Math.max(...weeklyTrendData.map((d) => d.count || 1), 1)) * 150}px`,
                      minHeight: "20px",
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-popover px-2 py-1 rounded">
                        {day.count} submissions
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">{day.dateString}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200">
          <CardHeader className="border-b bg-muted/30">
            <CardTitle className="flex items-center">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                <PieChart className="h-4 w-4 text-primary" />
              </div>
              Verification Overview
            </CardTitle>
            <CardDescription>Status and risk distribution of KYC verifications</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground text-center">Status Distribution</h4>
                <div className="space-y-2">
                  {kycStatusData.map((status) => (
                    <div key={status.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium flex items-center">
                          <span
                            className="w-2 h-2 rounded-full mr-1.5"
                            style={{ backgroundColor: COLORS[status.name as keyof typeof COLORS] }}
                          ></span>
                          {status.name.charAt(0) + status.name.slice(1).toLowerCase()}
                        </span>
                        <span>
                          {status.value} (
                          {kycVerifications.length > 0
                            ? ((status.value / kycVerifications.length) * 100).toFixed(0)
                            : 0}
                          %)
                        </span>
                      </div>
                      <Progress
                        value={kycVerifications.length > 0 ? (status.value / kycVerifications.length) * 100 : 0}
                        className={cn(
                          "h-1.5",
                          status.name === "APPROVED"
                            ? "[&>div]:bg-green-500"
                            : status.name === "PENDING"
                              ? "[&>div]:bg-amber-500"
                              : "[&>div]:bg-red-500",
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground text-center">Risk Distribution</h4>
                <div className="space-y-2">
                  {kycRiskData.map((risk) => (
                    <div key={risk.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium flex items-center">
                          <span
                            className="w-2 h-2 rounded-full mr-1.5"
                            style={{ backgroundColor: COLORS[risk.name as keyof typeof COLORS] }}
                          ></span>
                          {risk.name}
                        </span>
                        <span>
                          {risk.value} (
                          {kycVerifications.length > 0 ? ((risk.value / kycVerifications.length) * 100).toFixed(0) : 0}
                          %)
                        </span>
                      </div>
                      <Progress
                        value={kycVerifications.length > 0 ? (risk.value / kycVerifications.length) * 100 : 0}
                        className={cn(
                          "h-1.5",
                          risk.name === "Low Risk"
                            ? "[&>div]:bg-green-500"
                            : risk.name === "Medium Risk"
                              ? "[&>div]:bg-amber-500"
                              : "[&>div]:bg-red-500",
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t bg-muted/10 flex justify-center">
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setIsExportOpen(true)}>
              <FileSpreadsheet className="h-3.5 w-3.5 mr-1" />
              Export Reports
            </Button>
          </CardFooter>
        </Card>
      </div>

     

      {/* KYC Verifications Table */}
      <Card className="hover:shadow-md transition-all duration-200">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
            <div>
              <CardTitle className="flex items-center">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                  <UserCheck className="h-4 w-4 text-primary" />
                </div>
                KYC Verifications
              </CardTitle>
              <CardDescription>Manage and review KYC verifications</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {selectedVerifications.length > 0 && (
                <Button variant="default" size="sm" onClick={() => setIsBatchActionOpen(true)}>
                  <CheckSquare className="h-4 w-4 mr-2" />
                  Batch Action ({selectedVerifications.length})
                </Button>
              )}

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      disabled={kycSearchTerm === "" && kycFilterStatus === "all" && kycFilterRisk === "all"}
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Reset Filters
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Clear all search and filter settings</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-muted/30 p-4 rounded-lg">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, ID..."
                  value={kycSearchTerm}
                  onChange={(e) => setKycSearchTerm(e.target.value)}
                  className="pl-8 max-w-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Select value={kycFilterRisk} onValueChange={setKycFilterRisk}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risks</SelectItem>
                    <SelectItem value="Low Risk">Low Risk</SelectItem>
                    <SelectItem value="Medium Risk">Medium Risk</SelectItem>
                    <SelectItem value="High Risk">High Risk</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={kycFilterStatus} onValueChange={setKycFilterStatus}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active filters display */}
            {(kycSearchTerm || kycFilterStatus !== "all" || kycFilterRisk !== "all") && (
              <div className="flex flex-wrap gap-2 mb-2">
                {kycSearchTerm && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <span>Search: {kycSearchTerm}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 ml-1"
                      onClick={() => setKycSearchTerm("")}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Clear search</span>
                    </Button>
                  </Badge>
                )}
                {kycFilterStatus !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <span>Status: {kycFilterStatus.charAt(0).toUpperCase() + kycFilterStatus.slice(1)}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 ml-1"
                      onClick={() => setKycFilterStatus("all")}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Clear status filter</span>
                    </Button>
                  </Badge>
                )}
                {kycFilterRisk !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <span>Risk: {kycFilterRisk}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 ml-1"
                      onClick={() => setKycFilterRisk("all")}
                    >
                      <X className="h-3 w-3" />
                      <span className="sr-only">Clear risk filter</span>
                    </Button>
                  </Badge>
                )}
              </div>
            )}

            {/* Results count */}
            <div className="text-sm text-muted-foreground mb-2">
              Showing {filteredAndSortedKycVerifications.length} of {kycVerifications.length} verifications
            </div>

            {/* Table */}
            <div className="rounded-lg border shadow-sm overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[40px]">
                      <Checkbox
                        checked={
                          filteredAndSortedKycVerifications.length > 0 &&
                          selectedVerifications.length === filteredAndSortedKycVerifications.length
                        }
                        onCheckedChange={handleCheckAllVerifications}
                        aria-label="Select all"
                      />
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("userName")}>
                      <div className="flex items-center">
                        Name
                        {sortConfig.key === "userName" && (
                          <ArrowUpDown
                            className={cn("ml-2 h-4 w-4", sortConfig.direction === "desc" ? "rotate-180" : "")}
                          />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("status")}>
                      <div className="flex items-center">
                        Status
                        {sortConfig.key === "status" && (
                          <ArrowUpDown
                            className={cn("ml-2 h-4 w-4", sortConfig.direction === "desc" ? "rotate-180" : "")}
                          />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("riskScore")}>
                      <div className="flex items-center">
                        Risk Score
                        {sortConfig.key === "riskScore" && (
                          <ArrowUpDown
                            className={cn("ml-2 h-4 w-4", sortConfig.direction === "desc" ? "rotate-180" : "")}
                          />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("createdAt")}>
                      <div className="flex items-center">
                        Submitted Date
                        {sortConfig.key === "createdAt" && (
                          <ArrowUpDown
                            className={cn("ml-2 h-4 w-4", sortConfig.direction === "desc" ? "rotate-180" : "")}
                          />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.length > 0 ? (
                    paginatedData.map((verification) => (
                      <TableRow key={verification.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedVerifications.includes(verification.id)}
                            onCheckedChange={() => handleCheckVerification(verification.id)}
                            aria-label={`Select verification for ${verification.user.firstName} ${verification.user.lastName}`}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage
                                src={`https://api.dicebear.com/6.x/initials/svg?seed=${verification.user.firstName} ${verification.user.lastName}`}
                              />
                              <AvatarFallback>
                                {verification.user.firstName[0]}
                                {verification.user.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">
                                {verification.user.firstName} {verification.user.lastName}
                              </div>
                              <div className="text-xs text-muted-foreground">{verification.user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              verification.status === "APPROVED"
                                ? "success"
                                : verification.status === "PENDING"
                                  ? "default"
                                  : "destructive"
                            }
                          >
                            {verification.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium"
                              style={{
                                backgroundColor: COLORS[getRiskLevel(verification.riskScore || 50)] + "20",
                                color: COLORS[getRiskLevel(verification.riskScore || 50)],
                              }}
                            >
                              {verification.riskScore}
                            </div>
                            <span className="text-sm">{getRiskLevel(verification.riskScore || 50)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(verification.createdAt).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="relative w-full flex-1">
                              <Progress
                                value={verification.verificationProgress}
                                className={cn(
                                  "h-1.5 flex-1",
                                  verification.status === "APPROVED"
                                    ? "[&>div]:bg-green-500"
                                    : verification.status === "REJECTED"
                                      ? "[&>div]:bg-red-500"
                                      : "[&>div]:bg-amber-500",
                                )}
                              />
                            </div>
                            <span className="text-xs">{verification.verificationProgress}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleViewDetails(verification)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>View Details</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>

                            {verification.status === "PENDING" && (
                              <>
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                        onClick={() => handleUpdateStatus(verification.id, "APPROVED")}
                                      >
                                        <Check className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Approve</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>

                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                        onClick={() => handleUpdateStatus(verification.id, "REJECTED")}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Reject</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <Info className="h-8 w-8 mb-2" />
                          <p>No verifications found</p>
                          <p className="text-sm">Try adjusting your filters</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center space-x-2">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredAndSortedKycVerifications.length)} of{" "}
                  {filteredAndSortedKycVerifications.length} entries
                </p>
                <Select
                  value={pageSize.toString()}
                  onValueChange={(value) => {
                    setPageSize(Number(value))
                    setCurrentPage(1)
                  }}
                >
                  <SelectTrigger className="h-8 w-[70px]">
                    <SelectValue placeholder={pageSize} />
                  </SelectTrigger>
                  <SelectContent side="top">
                    {[5, 10, 20, 50, 100].map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => 
                      page === 1 || 
                      page === totalPages || 
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    )
                    .map((page, i, array) => (
                      <React.Fragment key={page}>
                        {i > 0 && array[i - 1] !== page - 1 && (
                          <span className="text-muted-foreground">...</span>
                        )}
                        <Button
                          variant={currentPage === page ? "default" : "outline"}
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      </React.Fragment>
                    ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t bg-muted/10">
          <div className="text-sm text-muted-foreground">
            {filteredAndSortedKycVerifications.length} of {kycVerifications.length} verifications
          </div>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setIsExportOpen(true)}>
            <Download className="h-3.5 w-3.5 mr-2" />
            Export Data
          </Button>
        </CardFooter>
      </Card>

      {/* KYC Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden rounded-xl">
          <DialogHeader className="space-y-4 bg-gradient-to-r from-primary/10 to-background p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
                KYC Details
              </DialogTitle>
              {selectedKyc && (
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      selectedKyc.status === "APPROVED"
                        ? "success"
                        : selectedKyc.status === "REJECTED"
                          ? "destructive"
                          : "default"
                    }
                    className="text-sm px-3 py-1"
                  >
                    {selectedKyc.status}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-sm"
                    style={{
                      backgroundColor: COLORS[getRiskLevel(selectedKyc.riskScore || 50)] + "20",
                      color: COLORS[getRiskLevel(selectedKyc.riskScore || 50)],
                    }}
                  >
                    {getRiskLevel(selectedKyc.riskScore || 50)}
                  </Badge>
                </div>
              )}
            </div>
            {selectedKyc && (
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage
                    src={`https://api.dicebear.com/6.x/initials/svg?seed=${selectedKyc.user?.firstName || ""} ${selectedKyc.user?.lastName || ""}`}
                  />
                  <AvatarFallback>
                    {selectedKyc.user?.firstName?.[0] || ""}
                    {selectedKyc.user?.lastName?.[0] || ""}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-semibold">
                    {selectedKyc.user?.firstName || ""} {selectedKyc.user?.lastName || ""}
                  </h2>
                  <p className="text-sm text-muted-foreground">Member ID: {selectedKyc.user?.memberId || "N/A"}</p>
                  <div className="flex items-center mt-1">
                    <div className="relative w-full flex-1">
                      <Progress
                        value={selectedKyc.verificationProgress}
                        className={cn(
                          "h-1.5 w-32 mr-2",
                          selectedKyc.status === "APPROVED"
                            ? "[&>div]:bg-green-500"
                            : selectedKyc.status === "REJECTED"
                              ? "[&>div]:bg-red-500"
                              : "[&>div]:bg-amber-500",
                        )}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{selectedKyc.verificationProgress}% Complete</span>
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>
          <Separator className="my-4" />
          <div className="flex flex-col h-[calc(100%-180px)]">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-grow">
              <TabsList className="grid w-full grid-cols-4 mb-4 p-1 bg-muted/30 rounded-lg">
                <TabsTrigger value="personal" className="text-sm rounded-md">
                  <User className="w-4 h-4 mr-2" /> Personal
                </TabsTrigger>
                <TabsTrigger value="employment" className="text-sm rounded-md">
                  <Briefcase className="w-4 h-4 mr-2" /> Employment
                </TabsTrigger>
                <TabsTrigger value="documents" className="text-sm rounded-md">
                  <CreditCard className="w-4 h-4 mr-2" /> Documents
                </TabsTrigger>
                <TabsTrigger value="notes" className="text-sm rounded-md">
                  <MessageSquare className="w-4 h-4 mr-2" /> Notes
                </TabsTrigger>
              </TabsList>
              <ScrollArea className="flex-grow pr-4 h-[calc(100%-50px)]">
                {selectedKyc && (
                  <>
                    <TabsContent value="personal" className="mt-4 space-y-6">
                      <Card className="hover:shadow-sm transition-all duration-200">
                        <CardContent className="pt-6 bg-muted/10">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {renderInfoItem(
                              <Mail className="w-5 h-5 text-primary" />,
                              "Email",
                              selectedKyc.user?.email,
                            )}
                            {renderInfoItem(
                              <Hash className="w-5 h-5 text-green-500" />,
                              "Member ID",
                              selectedKyc.user?.memberId,
                            )}
                            {renderInfoItem(
                              <CreditCard className="w-5 h-5 text-purple-500" />,
                              "ID Type",
                              selectedKyc.idType,
                            )}
                            {renderInfoItem(
                              <Hash className="w-5 h-5 text-orange-500" />,
                              "ID Number",
                              selectedKyc.idNumber,
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                    <TabsContent value="employment" className="mt-4 space-y-6">
                      <Card className="hover:shadow-sm transition-all duration-200">
                        <CardContent className="pt-6 bg-muted/10">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {renderInfoItem(
                              <Briefcase className="w-5 h-5 text-indigo-500" />,
                              "Employment Status",
                              selectedKyc.employmentStatus,
                            )}
                            {renderInfoItem(
                              <DollarSign className="w-5 h-5 text-emerald-500" />,
                              "Annual Income",
                              `ZMK ${selectedKyc.annualIncome.toLocaleString()}`,
                            )}
                          </div>
                          <div className="mt-6">
                            <h3 className="text-sm font-medium mb-2">Risk Assessment</h3>
                            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                              <div
                                className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold"
                                style={{
                                  backgroundColor: COLORS[getRiskLevel(selectedKyc.riskScore || 50)] + "20",
                                  color: COLORS[getRiskLevel(selectedKyc.riskScore || 50)],
                                }}
                              >
                                {selectedKyc.riskScore}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between mb-1">
                                  <span className="text-sm font-medium">
                                    {getRiskLevel(selectedKyc.riskScore || 50)}
                                  </span>
                                  <span className="text-sm text-muted-foreground">{selectedKyc.riskScore}/100</span>
                                </div>
                                <Progress
                                  value={selectedKyc.riskScore}
                                  className={cn(
                                    "h-2",
                                    getRiskLevel(selectedKyc.riskScore || 50) === "Low Risk"
                                      ? "[&>div]:bg-green-500"
                                      : getRiskLevel(selectedKyc.riskScore || 50) === "Medium Risk"
                                        ? "[&>div]:bg-amber-500"
                                        : "[&>div]:bg-red-500",
                                  )}
                                />
                                <p className="text-xs text-muted-foreground mt-2">
                                  This risk score is calculated based on employment status, income level, and document
                                  verification.
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                    <TabsContent value="documents" className="mt-4 space-y-6">
                      <Card className="hover:shadow-sm transition-all duration-200">
                        <CardContent className="pt-6 bg-muted/10">
                          <div className="grid gap-6">
                            <div>
                              <h3 className="font-semibold mb-3">ID Document</h3>
                              <div className="space-y-2">
                                {selectedKyc.idImage ? (
                                  <a
                                    href={selectedKyc.idImage}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center p-2 bg-muted rounded-md hover:bg-muted/80 transition-colors"
                                  >
                                    <FileText className="h-5 w-5 mr-2 text-primary" />
                                    <span className="text-sm font-medium">ID Document</span>
                                  </a>
                                ) : (
                                  <p className="text-sm text-muted-foreground">No ID document uploaded</p>
                                )}
                              </div>
                            </div>

                            <div>
                              <h3 className="font-semibold mb-3">Payslips</h3>
                              {renderDocumentLinks(selectedKyc.payslips, "Payslip")}
                            </div>

                            <div>
                              <h3 className="font-semibold mb-3">Bank Statements</h3>
                              {renderDocumentLinks(selectedKyc.bankStatements, "Bank Statement")}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                    <TabsContent value="notes" className="mt-4 space-y-6">
                      <Card className="hover:shadow-sm transition-all duration-200">
                        <CardContent className="pt-6 bg-muted/10">
                          <div className="space-y-4">
                            <h3 className="font-semibold">Verification Notes</h3>

                            <div className="space-y-4 mb-6">
                              {selectedKyc.notes && selectedKyc.notes.length > 0 ? (
                                selectedKyc.notes.map((note) => (
                                  <div key={note.id} className="bg-muted p-3 rounded-lg relative">
                                    <div className="flex justify-between items-start">
                                      <div className="flex items-start gap-2">
                                        <Avatar className="h-6 w-6">
                                          <AvatarFallback className="text-xs">
                                            {note.createdBy
                                              .split(" ")
                                              .map((n) => n[0])
                                              .join("")}
                                          </AvatarFallback>
                                        </Avatar>
                                        <div>
                                          <div className="text-sm font-medium">{note.createdBy}</div>
                                          <div className="text-xs text-muted-foreground">
                                            {new Date(note.createdAt).toLocaleString()}
                                          </div>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 opacity-0 group-hover:opacity-100 absolute top-2 right-2"
                                        onClick={() => handleDeleteNote(note.id)}
                                      >
                                        <Trash className="h-3 w-3 text-muted-foreground" />
                                      </Button>
                                    </div>
                                    <p className="mt-2 text-sm whitespace-pre-wrap">{note.content}</p>
                                  </div>
                                ))
                              ) : (
                                <div className="text-center p-6 text-muted-foreground">
                                  <MessageSquare className="mx-auto h-8 w-8 mb-2" />
                                  <p>No notes yet</p>
                                </div>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="new-note">Add a Note</Label>
                              <Textarea
                                id="new-note"
                                placeholder="Enter your note here..."
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                              />
                              <Button onClick={handleAddNote} disabled={!newNote.trim()} className="w-full">
                                <Plus className="mr-2 h-4 w-4" />
                                Add Note
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </>
                )}
              </ScrollArea>
            </Tabs>
          </div>
          <Separator className="my-4" />
          <DialogFooter className="flex justify-between items-center sticky bottom-0 bg-background py-4">
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            {selectedKyc && selectedKyc.status === "PENDING" && (
              <div className="flex space-x-2">
                <Button
                  variant="destructive"
                  onClick={() => handleUpdateStatus(selectedKyc.id, "REJECTED")}
                  disabled={!!actionLoading}
                >
                  {actionLoading === "REJECTED" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <X className="mr-2 h-4 w-4" />
                      Reject
                    </>
                  )}
                </Button>
                <Button
                  variant="default"
                  onClick={() => handleUpdateStatus(selectedKyc.id, "APPROVED")}
                  disabled={!!actionLoading}
                >
                  {actionLoading === "APPROVED" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Approve
                    </>
                  )}
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Action Dialog */}
      <Dialog open={isBatchActionOpen} onOpenChange={setIsBatchActionOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Batch Update</DialogTitle>
            <DialogDescription>
              Update the status of {selectedVerifications.length} selected verifications.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <RadioGroup value={batchAction || ""} onValueChange={(value: any) => setBatchAction(value)}>
              <div className="flex items-center space-x-2 mb-3">
                <RadioGroupItem value="APPROVED" id="approve" />
                <Label htmlFor="approve" className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                  Approve all selected
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="REJECTED" id="reject" />
                <Label htmlFor="reject" className="flex items-center">
                  <X className="h-4 w-4 mr-2 text-red-500" />
                  Reject all selected
                </Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBatchActionOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleBatchAction}
              disabled={!batchAction || selectedVerifications.length === 0 || !!actionLoading}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Export KYC Data</DialogTitle>
            <DialogDescription>Select a format to export your KYC verification data.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <RadioGroup value={exportFormat} onValueChange={setExportFormat}>
              <div className="flex items-center space-x-2 mb-3">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="flex items-center">
                  <FileSpreadsheet className="h-4 w-4 mr-2 text-green-500" />
                  CSV Format
                </Label>
              </div>
              <div className="flex items-center space-x-2 mb-3">
                <RadioGroupItem value="xlsx" id="xlsx" />
                <Label htmlFor="xlsx" className="flex items-center">
                  <FileSpreadsheet className="h-4 w-4 mr-2 text-blue-500" />
                  Excel Format
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-red-500" />
                  PDF Format
                </Label>
              </div>
            </RadioGroup>

            <div className="flex items-center space-x-2">
              <Checkbox id="current-filter" />
              <Label htmlFor="current-filter">
                Export only filtered data ({filteredAndSortedKycVerifications.length} items)
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExportOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport}>
              <DownloadCloud className="mr-2 h-4 w-4" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Analysis Dialog */}
      <Dialog open={isAiAnalysisOpen} onOpenChange={setIsAiAnalysisOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-primary" />
              AI Verification Analysis
            </DialogTitle>
            <DialogDescription>
              Our AI analyzes verification patterns and suggests workflow improvements.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {aiAnalysisLoading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Analyzing verification data...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted">
                  <h3 className="font-medium mb-2 flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                    Verification Efficiency
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Your team is approving verifications 15% faster than last month, with a current average of 2.3 hours
                    per verification.
                  </p>
                  <div className="bg-background rounded p-2 text-xs">
                    <span className="font-medium">Recommendation:</span> Maintain the current verification process,
                    which is showing good efficiency improvements.
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted">
                  <h3 className="font-medium mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
                    Rejection Analysis
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    43% of rejections are due to incomplete documentation. This is higher than the industry benchmark of
                    30%.
                  </p>
                  <div className="bg-background rounded p-2 text-xs">
                    <span className="font-medium">Recommendation:</span> Improve the documentation requirements
                    explanation in the submission form to reduce incomplete submissions.
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted">
                  <h3 className="font-medium mb-2 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
                    Risk Pattern Detection
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    We've detected a cluster of high-risk submissions from similar IP addresses and with similar
                    document patterns.
                  </p>
                  <div className="bg-background rounded p-2 text-xs">
                    <span className="font-medium">Recommendation:</span> Enable IP tracking and document similarity
                    detection to flag potential fraudulent submission patterns automatically.
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            {!aiAnalysisLoading && <Button onClick={() => setIsAiAnalysisOpen(false)}>Close</Button>}
            {!aiAnalysisLoading && (
              <Button variant="outline" onClick={runAiAnalysis}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Run New Analysis
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

