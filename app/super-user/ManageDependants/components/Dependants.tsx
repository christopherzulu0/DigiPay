"use client"

import type React from "react"
import { useState, useEffect, useMemo } from "react"
import { Search, ChevronDown, ChevronUp, Loader2, Users, Filter, Settings, Eye, User, Calendar, FileText, MapPin, Phone, Mail, Heart, Download, RefreshCw, ArrowUpDown, Clock, Printer, Share2, BarChart3, PieChart, LineChart, FileSpreadsheet } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart as RechartsLineChart,
  Line,
} from "recharts"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useMediaQuery } from "../hooks/use-mobile"

type AppUser = {
  id: number
  firstName: string
  lastName: string
  email: string
}

type Dependent = {
  id: number
  userId: number
  firstName: string
  lastName: string
  relationship: string
  nrcPassportBirthRecordNumber: string
  residentialAddress: string
  gender: string
  dob: string
  primaryContact: string
  email: string
  profileCompleteness: number
  nrcPassportBirthRecordImage?: string
  status?: "active" | "pending" | "inactive"
  notes?: string
  lastUpdated?: string
  dependentMemberId?: string
  healthInfo?: {
    bloodType?: string
    allergies?: string[]
    medicalConditions?: string[]
    medications?: string[]
  }
}

type AuditLogEntry = {
  id: number
  dependentId: number
  action: "create" | "update" | "delete"
  timestamp: string
  details: string
  userId?: number
  userName?: string
}

type ColumnVisibility = {
  [key: string]: boolean
}

type DashboardStats = {
  totalDependents: number
  averageAge: number
  maleCount: number
  femaleCount: number
  averageCompleteness: number
  activeCount: number
  pendingCount: number
  inactiveCount: number
}

// API functions
const fetchUsers = async (): Promise<AppUser[]> => {
  try {
    const response = await fetch("/api/all-users")
    if (!response.ok) throw new Error("Failed to fetch users")
    return response.json()
  } catch (error) {
    console.error("Error fetching users:", error)
    return []
  }
}

const fetchDependents = async (userId: number | null): Promise<Dependent[]> => {
  try {
    if (userId === null) return []

    const url = `/api/admin/dependants?userId=${userId}`
    console.log("Fetching dependents from:", url)

    const response = await fetch(url)
    if (!response.ok) throw new Error("Failed to fetch dependents")

    const data = await response.json()
    console.log("Fetched dependents:", data)
    return data
  } catch (error) {
    console.error("Error fetching dependents:", error)
    return []
  }
}

const fetchAuditLog = async (dependentId?: number): Promise<AuditLogEntry[]> => {
  try {
    const url = dependentId ? `/api/admin/audit-log?dependentId=${dependentId}` : "/api/admin/audit-log"
    const response = await fetch(url)
    if (!response.ok) throw new Error("Failed to fetch audit log")
    return response.json()
  } catch (error) {
    console.log("Error fetching audit log:", error)
    return []
  }
}

const renderStatusBadge = (status?: string) => {
  if (!status) {
    return (
      <Badge variant="outline" className="bg-gray-100 text-gray-500">
        Unknown
      </Badge>
    )
  }

  switch (status) {
    case "active":
      return (
        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
          Active
        </Badge>
      )
    case "pending":
      return (
        <Badge variant="outline" className="text-yellow-600 border-yellow-600 bg-yellow-50">
          Pending
        </Badge>
      )
    case "inactive":
      return (
        <Badge variant="secondary" className="bg-gray-200 text-gray-700">
          Inactive
        </Badge>
      )
    default:
      return (
        <Badge variant="outline" className="bg-gray-100 text-gray-500">
          {status}
        </Badge>
      )
  }
}

const getProfileCompleteness = (dependent: Dependent): number => {
  if (dependent.profileCompleteness) return dependent.profileCompleteness;
  
  const requiredFields = ['firstName', 'lastName', 'relationship', 'gender', 'dob', 'primaryContact', 'nrcPassportBirthRecordNumber'];
  const optionalFields = ['email', 'residentialAddress', 'nrcPassportBirthRecordImage'];
  
  const requiredCount = requiredFields.filter(field => 
    dependent[field as keyof Dependent] && dependent[field as keyof Dependent] !== '').length;
  const optionalCount = optionalFields.filter(field => 
    dependent[field as keyof Dependent] && dependent[field as keyof Dependent] !== '').length;
    
  return Math.round((requiredCount / requiredFields.length * 70) + (optionalCount / optionalFields.length * 30));
}

export default function Dependents() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const isMobile = useMediaQuery("(max-width: 768px)")

  const exportDependentsToCSV = async (dependentIds: number[]): Promise<void> => {
    try {
      // Get the data to export from the filtered dependents
      const dataToExport = filteredDependents
        .filter((d: Dependent) => dependentIds.includes(d.id))
        .map((d: Dependent) => ({
          "Member ID": d.dependentMemberId || "N/A",
          "First Name": d.firstName,
          "Last Name": d.lastName,
          "Relationship": d.relationship,
          "Gender": d.gender,
          "Date of Birth": new Date(d.dob).toLocaleDateString(),
          "ID Number": d.nrcPassportBirthRecordNumber,
          "Email": d.email || "N/A",
          "Primary Contact": d.primaryContact,
          "Residential Address": d.residentialAddress || "N/A",
          "Status": d.status || "N/A",
          "Profile Completeness": `${getProfileCompleteness(d)}%`
        }));

      if (dataToExport.length === 0) {
        throw new Error("No data to export");
      }

      // Create CSV content
      const headers = Object.keys(dataToExport[0]);
      const csvContent = [
        headers.join(","),
        ...dataToExport.map((row: Record<string, string>) => 
          headers.map(header => 
            JSON.stringify(row[header] || "")
          ).join(",")
        )
      ].join("\n");

      // Create and download the file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `dependents-export-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting dependents:", error);
      throw new Error("Failed to export dependents");
    }
  }

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [selectedDependents, setSelectedDependents] = useState<number[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm)
  const [advancedFilters, setAdvancedFilters] = useState<{
    ageRange: [number, number]
    gender: string
    relationship: string
    status: string
    completeness: [number, number]
  }>({
    ageRange: [0, 100],
    gender: "all",
    relationship: "all",
    status: "all",
    completeness: [0, 100],
  })
  const [sortColumn, setSortColumn] = useState<keyof Dependent>("lastName")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedDependent, setSelectedDependent] = useState<Dependent | null>(null)
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>({
    name: true,
    relationship: true,
    nrcPassportBirthRecordNumber: true,
    gender: true,
    dob: true,
    profileCompleteness: true,
    status: true,
    lastUpdated: false,
  })
  const [isExporting, setIsExporting] = useState(false)
  const [viewMode, setViewMode] = useState<"table" | "cards">("table")
  const [chartType, setChartType] = useState<"bar" | "pie" | "line">("bar")
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false)
  const [dashboardTimeRange, setDashboardTimeRange] = useState<"week" | "month" | "year">("month")

  const itemsPerPage = 10

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const { data: users = [], isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  })

  const { data: dependents = [], isLoading: isLoadingDependents } = useQuery({
    queryKey: ["dependents", selectedUserId],
    queryFn: () => fetchDependents(selectedUserId),
    enabled: selectedUserId !== null,
  })

  const { data: auditLog = [], isLoading: isLoadingAuditLog } = useQuery({
    queryKey: ["auditLog"],
    queryFn: () => fetchAuditLog(),
  })

  useEffect(() => {
    if (users.length > 0 && selectedUserId === null) {
      const initialUserId = users[0].id
      console.log("Setting initial user:", initialUserId)
      setSelectedUserId(initialUserId)
    } else if (users.length === 0) {
      console.warn("No users available to select.")
    }
  }, [users, selectedUserId])

  const getAge = (dob: string): number => {
    const today = new Date()
    const birthDate = new Date(dob)
    let age = today.getFullYear() - birthDate.getFullYear()
    const m = today.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const getUserName = (userId: number): string => {
    const user = users.find((u) => u.id === userId)
    return user ? `${user.firstName} ${user.lastName}` : "Unknown User"
  }

  const handleSort = (column: keyof Dependent) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const handleExportDependents = async () => {
    try {
      setIsExporting(true)
      const ids = selectedDependents.length > 0 ? selectedDependents : dependents.map((d) => d.id)
      await exportDependentsToCSV(ids)

      toast({
        title: "Success",
        description: `${ids.length} dependent(s) exported successfully`,
        variant: "default",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to export dependents",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case "f":
            e.preventDefault()
            document.getElementById("search-input")?.focus()
            break
          case "e":
            e.preventDefault()
            handleExportDependents()
            break
        }
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [selectedDependents])

  const filteredDependents = useMemo(() => {
    console.log("Filtering dependents:", { debouncedSearchTerm, dependentsLength: dependents.length })

    if (!debouncedSearchTerm && Object.values(advancedFilters).every((val) => val === "all" || (Array.isArray(val) && val[0] === 0 && val[1] === 100))) {
      console.log("No filters applied, returning all dependents")
      return dependents
    }

    return dependents.filter((d) => {
      const fullName = `${d.firstName} ${d.lastName}`.toLowerCase()
      const searchMatch =
        !debouncedSearchTerm ||
        fullName.includes(debouncedSearchTerm.toLowerCase()) ||
        (d.nrcPassportBirthRecordNumber?.toLowerCase() || "").includes(debouncedSearchTerm.toLowerCase()) ||
        (d.email?.toLowerCase() || "").includes(debouncedSearchTerm.toLowerCase()) ||
        (d.dependentMemberId?.toLowerCase() || "").includes(debouncedSearchTerm.toLowerCase())

      const age = getAge(d.dob)
      const ageMatch = age >= advancedFilters.ageRange[0] && age <= advancedFilters.ageRange[1]
      const genderMatch = advancedFilters.gender === "all" || d.gender === advancedFilters.gender
      const relationshipMatch = advancedFilters.relationship === "all" || d.relationship === advancedFilters.relationship
      const statusMatch = advancedFilters.status === "all" || d.status === advancedFilters.status
      const completenessMatch =
        getProfileCompleteness(d) >= advancedFilters.completeness[0] &&
        getProfileCompleteness(d) <= advancedFilters.completeness[1]

      const matches = searchMatch && ageMatch && genderMatch && relationshipMatch && statusMatch && completenessMatch
      console.log(`Dependent ${fullName}:`, { searchMatch, ageMatch, genderMatch, relationshipMatch, statusMatch, completenessMatch, matches })
      return matches
    })
  }, [dependents, debouncedSearchTerm, advancedFilters])

  const sortedDependents = useMemo(() => {
    return [...filteredDependents].sort((a, b) => {
      let valueA = a[sortColumn]
      let valueB = b[sortColumn]

      if (sortColumn === "dob" || sortColumn === "lastUpdated") {
        valueA = new Date(valueA as string).getTime()
        valueB = new Date(valueB as string).getTime()
      }

      if (valueA < valueB) return sortDirection === "asc" ? -1 : 1
      if (valueA > valueB) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [filteredDependents, sortColumn, sortDirection])

  const paginatedDependents = sortedDependents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalPages = Math.ceil(sortedDependents.length / itemsPerPage)

  const dashboardStats = useMemo((): DashboardStats => {
    const totalDependents = filteredDependents.length
    const averageAge =
      totalDependents > 0
        ? Math.round(filteredDependents.reduce((sum, d) => sum + getAge(d.dob), 0) / totalDependents)
        : 0
    const maleCount = filteredDependents.filter((d) => d.gender === "Male").length
    const femaleCount = filteredDependents.filter((d) => d.gender === "Female").length
    const averageCompleteness =
      totalDependents > 0
        ? Math.round(filteredDependents.reduce((sum, d) => sum + getProfileCompleteness(d), 0) / totalDependents)
        : 0
    const activeCount = filteredDependents.filter((d) => d.status === "active").length
    const pendingCount = filteredDependents.filter((d) => d.status === "pending").length
    const inactiveCount = filteredDependents.filter((d) => d.status === "inactive").length

    return {
      totalDependents,
      averageAge,
      maleCount,
      femaleCount,
      averageCompleteness,
      activeCount,
      pendingCount,
      inactiveCount,
    }
  }, [filteredDependents])

  const relationshipData = useMemo(() => {
    const relationshipCounts = filteredDependents.reduce(
      (acc, d) => {
        acc[d.relationship] = (acc[d.relationship] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
    return Object.entries(relationshipCounts).map(([name, value]) => ({ name, value }))
  }, [filteredDependents])

  const statusData = useMemo(() => {
    return [
      { name: "Active", value: dashboardStats.activeCount },
      { name: "Pending", value: dashboardStats.pendingCount },
      { name: "Inactive", value: dashboardStats.inactiveCount },
    ]
  }, [dashboardStats])

  const ageDistributionData = useMemo(() => {
    const ageGroups = {
      "0-10": 0,
      "11-20": 0,
      "21-30": 0,
      "31-40": 0,
      "41-50": 0,
      "51+": 0,
    }

    filteredDependents.forEach((d) => {
      const age = getAge(d.dob)
      if (age <= 10) ageGroups["0-10"]++
      else if (age <= 20) ageGroups["11-20"]++
      else if (age <= 30) ageGroups["21-30"]++
      else if (age <= 40) ageGroups["31-40"]++
      else if (age <= 50) ageGroups["41-50"]++
      else ageGroups["51+"]++
    })

    return Object.entries(ageGroups).map(([name, value]) => ({ name, value }))
  }, [filteredDependents])

  const completenessOverTimeData = useMemo(() => {
    return [
      { name: "Jan", completeness: 65 },
      { name: "Feb", completeness: 68 },
      { name: "Mar", completeness: 70 },
      { name: "Apr", completeness: 72 },
      { name: "May", completeness: 75 },
      { name: "Jun", completeness: 78 },
      { name: "Jul", completeness: 80 },
      { name: "Aug", completeness: 82 },
      { name: "Sep", completeness: 85 },
      { name: "Oct", completeness: 87 },
      { name: "Nov", completeness: 90 },
      { name: "Dec", completeness: 92 },
    ]
  }, [])

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"]

  const isLoading = isLoadingUsers || isLoadingDependents || isLoadingAuditLog

  const handleBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      setAdvancedFilters((prev) => ({ ...prev, relationship: data.activePayload[0].payload.name }))
    }
  }

  const renderChartView = () => {
    switch (chartType) {
      case "bar":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Dependents by Relationship</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <ChartContainer>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={relationshipData} onClick={handleBarClick}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#8884d8" name="Count">
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <ChartTooltipContent>
                                  <p className="font-medium">{payload[0].payload.name}</p>
                                  <p className="text-sm text-muted-foreground">Count: {payload[0].value}</p>
                                </ChartTooltipContent>
                              )
                            }
                            return null
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Age Distribution</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <ChartContainer>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={ageDistributionData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#82ca9d" name="Count">
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <ChartTooltipContent>
                                  <p className="font-medium">{payload[0].payload.name} years</p>
                                  <p className="text-sm text-muted-foreground">Count: {payload[0].value}</p>
                                </ChartTooltipContent>
                              )
                            }
                            return null
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        )
      case "pie":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Dependents by Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer>
                  <ResponsiveContainer width="100%" height={350}>
                    <RechartsPieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gender Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer>
                  <ResponsiveContainer width="100%" height={350}>
                    <RechartsPieChart>
                      <Pie
                        data={[
                          { name: "Male", value: dashboardStats.maleCount },
                          { name: "Female", value: dashboardStats.femaleCount },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        <Cell fill="#0088FE" />
                        <Cell fill="#FF8042" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        )
      case "line":
        return (
          <Card>
            <CardHeader>
              <CardTitle>Profile Completeness Over Time</CardTitle>
              <CardDescription>Average profile completeness trend</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer>
                <ResponsiveContainer width="100%" height={350}>
                  <RechartsLineChart data={completenessOverTimeData}>
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="completeness"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                      name="Completeness %"
                    />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  const renderCardView = () => {
    if (paginatedDependents.length === 0) {
      return (
        <div className="flex justify-center items-center p-8 bg-white rounded-lg shadow-sm">
          <div className="text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No dependents found</h3>
            <p className="text-sm text-muted-foreground">
              {debouncedSearchTerm || advancedFilters.status !== "all" || advancedFilters.gender !== "all"
                ? "Try adjusting your search or filter criteria."
                : "Please select a different user or check your filters."}
            </p>
          </div>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedDependents.map((dependent) => (
          <Card key={dependent.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-100 hover:border-blue-200">
            <CardHeader className="pb-2 bg-gradient-to-r from-blue-50 to-slate-50">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={selectedDependents.includes(dependent.id)}
                    onCheckedChange={(checked) => {
                      setSelectedDependents(
                        checked
                          ? [...selectedDependents, dependent.id]
                          : selectedDependents.filter((id) => id !== dependent.id),
                      )
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div>
                    <CardTitle className="text-lg">{`${dependent.firstName} ${dependent.lastName}`}</CardTitle>
                    <CardDescription>{dependent.relationship}</CardDescription>
                  </div>
                </div>
                <div>
                  {dependent.dependentMemberId && (
                    <span className="text-xs font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded-md mb-1 block">
                      {dependent.dependentMemberId}
                    </span>
                  )}
                  {renderStatusBadge(dependent.status)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="py-3 px-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-blue-500" />
                  <span>{new Date(dependent.dob).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4 text-green-500" />
                  <span>{dependent.gender}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="h-4 w-4 text-orange-500" />
                  <span>{dependent.primaryContact}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="h-4 w-4 text-purple-500" />
                  <span className="truncate">{dependent.nrcPassportBirthRecordNumber}</span>
                </div>
              </div>
              <div className="mt-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">Profile Completeness</span>
                  <span className="text-xs font-medium">{getProfileCompleteness(dependent)}%</span>
                </div>
                <Progress value={getProfileCompleteness(dependent)} className="h-2" />
              </div>
            </CardContent>
            <CardFooter className="flex justify-center pt-2 bg-gray-50">
              <Button variant="outline" size="sm" onClick={() => setSelectedDependent(dependent)} className="hover:bg-blue-50">
                <Eye className="h-4 w-4 mr-1" /> View Details
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    )
  }

  useEffect(() => {
    console.log("Selected User ID:", selectedUserId)
    console.log("Raw Dependents:", dependents)
    console.log("Filtered Dependents Count:", filteredDependents.length)
    console.log("Pagination:", { currentPage, itemsPerPage, totalDependents: sortedDependents.length })
  }, [selectedUserId, dependents, filteredDependents, sortedDependents, currentPage, itemsPerPage])

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <Select value={selectedUserId?.toString() || ""} onValueChange={(value) => setSelectedUserId(Number(value))}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select a user" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {user.firstName} {user.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center">
            <Badge variant="outline" className="ml-2">
              {filteredDependents.length} dependents
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportDependents} disabled={isExporting || dependents.length === 0}>
            {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Export
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" /> Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => window.print()}>
                <Printer className="mr-2 h-4 w-4" /> Print List
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 className="mr-2 h-4 w-4" /> Share
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => queryClient.invalidateQueries({ queryKey: ["dependents"] })}>
                <RefreshCw className="mr-2 h-4 w-4" /> Refresh Data
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white shadow-sm hover:shadow-md transition-shadow duration-200 border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Dependents</CardTitle>
            <div className="bg-blue-100 p-2 rounded-full">
              <Users className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">{dashboardStats.totalDependents}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {dashboardStats.activeCount} active, {dashboardStats.pendingCount} pending
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-white shadow-sm hover:shadow-md transition-shadow duration-200 border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Age</CardTitle>
            <div className="bg-green-100 p-2 rounded-full">
              <Calendar className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">{dashboardStats.averageAge || "N/A"}</div>
            <p className="text-xs text-muted-foreground mt-1">Years old</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-white shadow-sm hover:shadow-md transition-shadow duration-200 border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gender Ratio</CardTitle>
            <div className="bg-orange-100 p-2 rounded-full">
              <User className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-700">{`${dashboardStats.maleCount}:${dashboardStats.femaleCount}`}</div>
            <p className="text-xs text-muted-foreground mt-1">Male to Female</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-white shadow-sm hover:shadow-md transition-shadow duration-200 border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Completeness</CardTitle>
            <div className="bg-purple-100 p-2 rounded-full">
              <FileText className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-700">{dashboardStats.averageCompleteness || 75}%</div>
            <Progress value={dashboardStats.averageCompleteness || 75} className="mt-2 bg-purple-100" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="table" className="w-full bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <TabsList className="flex flex-col sm:flex-row">
            <TabsTrigger value="table">Table View</TabsTrigger>
            <TabsTrigger value="cards">Card View</TabsTrigger>
            <TabsTrigger value="chart">Analytics</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <div className="flex items-center gap-2">
              <Button
                variant={chartType === "bar" ? "default" : "outline"}
                size="sm"
                className="h-8"
                onClick={() => setChartType("bar")}
              >
                <BarChart3 className="h-4 w-4 mr-1" /> Bar
              </Button>
              <Button
                variant={chartType === "pie" ? "default" : "outline"}
                size="sm"
                className="h-8"
                onClick={() => setChartType("pie")}
              >
                <PieChart className="h-4 w-4 mr-1" /> Pie
              </Button>
              <Button
                variant={chartType === "line" ? "default" : "outline"}
                size="sm"
                className="h-8"
                onClick={() => setChartType("line")}
              >
                <LineChart className="h-4 w-4 mr-1" /> Line
              </Button>
            </div>
          </div>
        </div>

        <TabsContent value="table" className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">
                    <Settings className="mr-2 h-4 w-4" /> Columns
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium leading-none">Toggle Columns</h4>
                    <div className="space-y-2">
                      {Object.entries(columnVisibility).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`column-${key}`}
                            checked={value}
                            onCheckedChange={(checked) =>
                              setColumnVisibility((prev) => ({ ...prev, [key]: checked === true }))
                            }
                          />
                          <label
                            htmlFor={`column-${key}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ["dependents"] })}>
                <RefreshCw className="mr-2 h-4 w-4" /> Refresh
              </Button>
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Search className="h-4 w-4 text-gray-400" />
              <Input
                id="search-input"
                className="w-full sm:w-64"
                placeholder="Search by name, ID, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setAdvancedFilters({
                    ageRange: [0, 100],
                    gender: "all",
                    relationship: "all",
                    status: "all",
                    completeness: [0, 100],
                  })
                }}
              >
                Clear Filters
              </Button>
              {isMobile ? (
                <Sheet open={isFilterDrawerOpen} onOpenChange={setIsFilterDrawerOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Advanced Filters</SheetTitle>
                      <SheetDescription>Filter dependents by various criteria</SheetDescription>
                    </SheetHeader>
                    <div className="space-y-4 py-4">
                      <FilterControls advancedFilters={advancedFilters} setAdvancedFilters={setAdvancedFilters} />
                    </div>
                  </SheetContent>
                </Sheet>
              ) : (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" /> Filters
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-4">
                      <h4 className="font-medium leading-none">Advanced Filters</h4>
                      <FilterControls advancedFilters={advancedFilters} setAdvancedFilters={setAdvancedFilters} />
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredDependents.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="flex flex-col items-center gap-2">
                  <Users className="h-8 w-8 text-muted-foreground" />
                  <h3 className="text-lg font-medium">No dependents found</h3>
                  <p className="text-sm text-muted-foreground">
                    {debouncedSearchTerm || advancedFilters.status !== "all" || advancedFilters.gender !== "all"
                      ? "Try adjusting your search or filter criteria."
                      : selectedUserId
                      ? "This user doesn't have any dependents yet."
                      : "Please select a user to view their dependents."}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={
                            selectedDependents.length === paginatedDependents.length && paginatedDependents.length > 0
                          }
                          onCheckedChange={(checked) => {
                            setSelectedDependents(checked ? paginatedDependents.map((d) => d.id) : [])
                          }}
                        />
                      </TableHead>
                      {columnVisibility.name && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("lastName")}>
                          <div className="flex items-center">
                            Name
                            {sortColumn === "lastName" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.relationship && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("relationship")}>
                          <div className="flex items-center">
                            Relationship
                            {sortColumn === "relationship" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.nrcPassportBirthRecordNumber && (
                        <TableHead>NRC/Passport/Birth Record</TableHead>
                      )}
                      {columnVisibility.gender && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("gender")}>
                          <div className="flex items-center">
                            Gender
                            {sortColumn === "gender" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.dob && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("dob")}>
                          <div className="flex items-center">
                            Date of Birth
                            {sortColumn === "dob" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.status && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("status")}>
                          <div className="flex items-center">
                            Status
                            {sortColumn === "status" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.profileCompleteness && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("profileCompleteness")}>
                          <div className="flex items-center">
                            Profile Completeness
                            {sortColumn === "profileCompleteness" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      {columnVisibility.lastUpdated && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort("lastUpdated")}>
                          <div className="flex items-center">
                            Last Updated
                            {sortColumn === "lastUpdated" ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="ml-1 h-4 w-4" />
                              ) : (
                                <ChevronDown className="ml-1 h-4 w-4" />
                              )
                            ) : (
                              <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                            )}
                          </div>
                        </TableHead>
                      )}
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedDependents.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={Object.values(columnVisibility).filter(Boolean).length + 2}
                          className="h-24 text-center"
                        >
                          No dependents found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedDependents.map((dependent) => (
                        <TableRow
                          key={dependent.id}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => setSelectedDependent(dependent)}
                        >
                          <TableCell>
                            <Checkbox
                              checked={selectedDependents.includes(dependent.id)}
                              onCheckedChange={(checked) => {
                                setSelectedDependents(
                                  checked
                                    ? [...selectedDependents, dependent.id]
                                    : selectedDependents.filter((id) => id !== dependent.id),
                                )
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </TableCell>
                          {columnVisibility.name && (
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage
                                    src={dependent.nrcPassportBirthRecordImage || `/placeholder.svg?height=32&width=32`}
                                  />
                                  <AvatarFallback>
                                    {dependent.firstName[0]}
                                    {dependent.lastName[0]}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium">{`${dependent.firstName} ${dependent.lastName}`}</div>
                                  <div className="text-xs text-muted-foreground">{dependent.email}</div>
                                </div>
                              </div>
                            </TableCell>
                          )}
                          {columnVisibility.relationship && <TableCell>{dependent.relationship}</TableCell>}
                          {columnVisibility.nrcPassportBirthRecordNumber && (
                            <TableCell>{dependent.nrcPassportBirthRecordNumber}</TableCell>
                          )}
                          {columnVisibility.gender && <TableCell>{dependent.gender}</TableCell>}
                          {columnVisibility.dob && (
                            <TableCell>{new Date(dependent.dob).toLocaleDateString()}</TableCell>
                          )}
                          {columnVisibility.status && <TableCell>{renderStatusBadge(dependent.status)}</TableCell>}
                          {columnVisibility.profileCompleteness && (
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Progress value={getProfileCompleteness(dependent)} className="w-[60px]" />
                                <span className="text-xs">{getProfileCompleteness(dependent)}%</span>
                              </div>
                            </TableCell>
                          )}
                          {columnVisibility.lastUpdated && (
                            <TableCell>
                              {dependent.lastUpdated ? (
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-xs">
                                    {new Date(dependent.lastUpdated).toLocaleDateString()}
                                  </span>
                                </div>
                              ) : (
                                "N/A"
                              )}
                            </TableCell>
                          )}
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedDependent(dependent)
                              }}
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-center">
            <div className="text-sm text-gray-500 mb-2 sm:mb-0">
              Showing {paginatedDependents.length} of {sortedDependents.length} dependents
            </div>
            <div className="flex justify-center items-center space-x-2">
              <Button variant="outline" onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}>
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                Next
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="cards">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Showing {paginatedDependents.length} of {sortedDependents.length} dependents
              </div>
              <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-gray-400" />
                <Input
                  id="search-input-cards"
                  className="w-64"
                  placeholder="Search by name or ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              renderCardView()
            )}

            <div className="flex justify-center items-center space-x-2 mt-4">
              <Button variant="outline" onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}>
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                Next
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="chart">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Dependent Analytics</h3>
              <Select value={dashboardTimeRange} onValueChange={(value) => setDashboardTimeRange(value as any)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Last Week</SelectItem>
                  <SelectItem value="month">Last Month</SelectItem>
                  <SelectItem value="year">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {renderChartView()}

            <Card>
              <CardHeader>
                <CardTitle>Dependent Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Profile Completeness</h4>
                    <div className="grid grid-cols-5 gap-1">
                      {[0, 1, 2, 3, 4].map((i) => {
                        const count = filteredDependents.filter(
                          (d) => getProfileCompleteness(d) >= i * 20 && getProfileCompleteness(d) < (i + 1) * 20,
                        ).length
                        return (
                          <div key={i} className="text-center">
                            <div className="text-sm font-medium">
                              {i * 20}-{(i + 1) * 20}%
                            </div>
                            <div className="text-2xl">{count}</div>
                            <div className="text-xs text-muted-foreground">dependents</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Status Distribution</h4>
                    <div className="grid grid-cols-3 gap-1">
                      <div className="text-center">
                        <div className="text-sm font-medium">Active</div>
                        <div className="text-2xl">{dashboardStats.activeCount}</div>
                        <div className="text-xs text-muted-foreground">dependents</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium">Pending</div>
                        <div className="text-2xl">{dashboardStats.pendingCount}</div>
                        <div className="text-xs text-muted-foreground">dependents</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium">Inactive</div>
                        <div className="text-2xl">{dashboardStats.inactiveCount}</div>
                        <div className="text-xs text-muted-foreground">dependents</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Age Distribution</h4>
                    <div className="grid grid-cols-3 gap-1">
                      <div className="text-center">
                        <div className="text-sm font-medium">0-18</div>
                        <div className="text-2xl">{filteredDependents.filter((d) => getAge(d.dob) <= 18).length}</div>
                        <div className="text-xs text-muted-foreground">minors</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium">19-60</div>
                        <div className="text-2xl">
                          {filteredDependents.filter((d) => getAge(d.dob) > 18 && getAge(d.dob) <= 60).length}
                        </div>
                        <div className="text-xs text-muted-foreground">adults</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium">60+</div>
                        <div className="text-2xl">{filteredDependents.filter((d) => getAge(d.dob) > 60).length}</div>
                        <div className="text-xs text-muted-foreground">dependents</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
              <CardDescription>Track all changes made to dependents</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAuditLog ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Dependent ID</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLog.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No audit records found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      auditLog.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>{new Date(entry.timestamp).toLocaleString()}</TableCell>
                          <TableCell>{entry.userName || "System"}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                entry.action === "create"
                                  ? "default"
                                  : entry.action === "update"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {entry.action}
                            </Badge>
                          </TableCell>
                          <TableCell>{entry.dependentId}</TableCell>
                          <TableCell>{entry.details}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ["auditLog"] })}>
                <RefreshCw className="mr-2 h-4 w-4" /> Refresh Log
              </Button>
              <Button variant="outline" className="ml-2" onClick={handleExportDependents}>
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Export Log
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedDependent && (
        <Dialog open={!!selectedDependent} onOpenChange={() => setSelectedDependent(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Dependent Details</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="col-span-1">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center space-y-4">
                    <Avatar className="h-32 w-32">
                      <AvatarImage
                        src={selectedDependent.nrcPassportBirthRecordImage || `/placeholder.svg?height=128&width=128`}
                        alt={`${selectedDependent.firstName} ${selectedDependent.lastName}`}
                      />
                      <AvatarFallback>
                        {selectedDependent.firstName[0]}
                        {selectedDependent.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <h2 className="text-xl font-bold text-center">
                      {selectedDependent.firstName} {selectedDependent.lastName}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{selectedDependent.relationship}</Badge>
                      {renderStatusBadge(selectedDependent.status)}
                    </div>
                    <div className="w-full">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-muted-foreground">Profile Completeness</span>
                        <span className="text-xs font-medium">{getProfileCompleteness(selectedDependent)}%</span>
                      </div>
                      <Progress value={getProfileCompleteness(selectedDependent)} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="col-span-2">
                <Tabs defaultValue="personal" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="personal">Personal</TabsTrigger>
                    <TabsTrigger value="contact">Contact</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                  </TabsList>
                  <TabsContent value="personal">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4">
                          <DetailItem icon={User} label="Gender" value={selectedDependent.gender} />
                          <DetailItem
                            icon={Calendar}
                            label="Date of Birth"
                            value={new Date(selectedDependent.dob).toLocaleDateString()}
                          />
                          <DetailItem icon={Heart} label="Relationship" value={selectedDependent.relationship} />
                          <DetailItem
                            icon={MapPin}
                            label="Residential Address"
                            value={selectedDependent.residentialAddress || "N/A"}
                          />
                          {selectedDependent.healthInfo?.bloodType && (
                            <DetailItem
                              icon={Heart}
                              label="Blood Type"
                              value={selectedDependent.healthInfo.bloodType}
                            />
                          )}
                          {selectedDependent.healthInfo?.allergies &&
                            selectedDependent.healthInfo.allergies.length > 0 && (
                              <div className="col-span-2">
                                <h3 className="text-sm font-medium mb-2">Allergies</h3>
                                <div className="flex flex-wrap gap-1">
                                  {selectedDependent.healthInfo.allergies.map((allergy, index) => (
                                    <Badge key={index} variant="outline">
                                      {allergy}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          {selectedDependent.lastUpdated && (
                            <DetailItem
                              icon={Clock}
                              label="Last Updated"
                              value={new Date(selectedDependent.lastUpdated).toLocaleString()}
                            />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="contact">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4">
                          <DetailItem icon={Phone} label="Primary Contact" value={selectedDependent.primaryContact} />
                          <DetailItem icon={Mail} label="Email" value={selectedDependent.email || "N/A"} />
                        </div>
                        {selectedDependent.notes && (
                          <div className="mt-4">
                            <h3 className="text-sm font-medium mb-2">Notes</h3>
                            <div className="p-3 bg-muted rounded-md text-sm">{selectedDependent.notes}</div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  <TabsContent value="documents">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <DetailItem
                            icon={FileText}
                            label="NRC/Passport/Birth Record"
                            value={selectedDependent.nrcPassportBirthRecordNumber}
                          />
                          {selectedDependent.dependentMemberId && (
                            <DetailItem
                              icon={FileText}
                              label="Dependent Member ID"
                              value={selectedDependent.dependentMemberId}
                            />
                          )}
                          {selectedDependent.nrcPassportBirthRecordImage && (
                            <div>
                              <h3 className="text-sm font-medium mb-2">NRC/Passport/Birth Record Image</h3>
                              <img
                                src={selectedDependent.nrcPassportBirthRecordImage || "/placeholder.svg"}
                                alt="NRC/Passport/Birth Record"
                                className="max-w-full h-auto rounded-md"
                              />
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: { icon: React.ElementType; label: string; value: string | number | undefined }) {
  return (
    <div className="flex items-center space-x-2">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-sm font-medium leading-none">{label}</p>
        <p className="text-sm text-muted-foreground">{formatValue(label, value)}</p>
      </div>
    </div>
  )
}

const formatValue = (label: string, value: string | number | undefined) => {
  if (value === undefined) return "-"

  if (label === "Date of Birth") {
    return new Date(value.toString()).toLocaleDateString()
  }
  if (label === "Profile Completeness") {
    return `${value}%`
  }
  return value.toString()
}

function FilterControls({
  advancedFilters,
  setAdvancedFilters,
}: {
  advancedFilters: any
  setAdvancedFilters: React.Dispatch<React.SetStateAction<any>>
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Age Range</Label>
        <Slider
          min={0}
          max={100}
          step={1}
          value={advancedFilters.ageRange}
          onValueChange={(value) =>
            setAdvancedFilters((prev: any) => ({ ...prev, ageRange: value as [number, number] }))
          }
        />
        <div className="flex justify-between text-sm text-gray-500">
          <span>{advancedFilters.ageRange[0]}</span>
          <span>{advancedFilters.ageRange[1]}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Profile Completeness</Label>
        <Slider
          min={0}
          max={100}
          step={1}
          value={advancedFilters.completeness}
          onValueChange={(value) =>
            setAdvancedFilters((prev: any) => ({ ...prev, completeness: value as [number, number] }))
          }
        />
        <div className="flex justify-between text-sm text-gray-500">
          <span>{advancedFilters.completeness[0]}%</span>
          <span>{advancedFilters.completeness[1]}%</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Gender</Label>
        <Select
          value={advancedFilters.gender}
          onValueChange={(value) => setAdvancedFilters((prev: any) => ({ ...prev, gender: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Relationship</Label>
        <Select
          value={advancedFilters.relationship}
          onValueChange={(value) => setAdvancedFilters((prev: any) => ({ ...prev, relationship: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Relationship" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Son">Son</SelectItem>
            <SelectItem value="Daughter">Daughter</SelectItem>
            <SelectItem value="Spouse">Spouse</SelectItem>
            <SelectItem value="Parent">Parent</SelectItem>
            <SelectItem value="Sibling">Sibling</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <Select
          value={advancedFilters.status}
          onValueChange={(value) => setAdvancedFilters((prev: any) => ({ ...prev, status: value }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}