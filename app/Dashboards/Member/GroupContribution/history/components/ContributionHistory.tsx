"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import type {
  Contribution,
  ContributionFilter,
  ContributionStats,
  ContributionHistoryResponse,
} from "../types/contribution"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  LineChart,
  Edit,
  Trash,
  DollarSign,
  Calculator,
  PieChart,
  ArrowUpRight,
  Filter,
  Loader2,
  ChevronUp,
  Search,
  RefreshCw,
  Calendar,
  BarChart3,
  FileText,
  X,
  Info,
  AlertCircle,
  Printer,
  Eye,
} from "lucide-react"
import { format, isWithinInterval, subMonths } from "date-fns"
import { Line, Pie, Bar } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement,
  BarElement,
} from "chart.js"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  BarElement,
)

interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
}

export function ContributionHistory() {
  // Context hooks
  const queryClient = useQueryClient()
  const router = useRouter()
  const { userId, isLoaded, isSignedIn } = useAuth()

  // State hooks
  const [filteredContributions, setFilteredContributions] = useState<Contribution[]>([])
  const [filters, setFilters] = useState<ContributionFilter>({
    type: [],
    amountRange: [0, 5000],
    dateRange: undefined,
    memberId: "all",
  })
  const [sortColumn, setSortColumn] = useState<keyof Contribution>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null)
  const [showStats, setShowStats] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("table")
  const [timeframe, setTimeframe] = useState<"all" | "3months" | "6months" | "1year">("all")
  const [hasPermission, setHasPermission] = useState(false)
  const [isLoadings, setIsLoadings] = useState(true)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  // Query hooks
  const {
    data: userHistory,
    isLoading,
    error,
    refetch,
  } = useQuery<ContributionHistoryResponse>({
    queryKey: ["contributionHistory"],
    queryFn: async () => {
      try {
        const response = await axios.get("/api/contributions/history")
        console.log("API response data:", response.data)

        if (response.data.contributions.length > 0) {
          console.log(
            "Sample contribution with allocations:",
            response.data.contributions[0].id,
            "Allocations:",
            response.data.contributions[0].allocations,
          )
        }

        return {
          contributions: response.data.contributions.map((contribution: Contribution) => ({
            ...contribution,
            date: new Date(contribution.date),
          })),
        }
      } catch (error) {
        console.error("Error fetching contribution history:", error)
        throw error
      }
    },
  })

  const { data: members } = useQuery<Member[]>({
    queryKey: ["members"],
    queryFn: async () => {
      const response = await axios.get("/api/users")
      return response.data
    },
  })

  // Memoized values
  const contributionTypes = useMemo(() => {
    if (!userHistory?.contributions) return []
    return Array.from(new Set(userHistory.contributions.map((contribution: Contribution) => contribution.type)))
  }, [userHistory?.contributions])

  const stats: ContributionStats = useMemo(() => {
    const amountByCategory = filteredContributions.reduce((acc, contribution) => {
      const category = contribution.category || 'General';
      acc[category] = (acc[category] || 0) + contribution.amount;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalContributions: filteredContributions.length,
      totalAmount: filteredContributions.reduce((sum, contribution) => sum + contribution.amount, 0),
      averageAmount:
        filteredContributions.length > 0
          ? filteredContributions.reduce((sum, contribution) => sum + contribution.amount, 0) /
            filteredContributions.length
          : 0,
      typeDistribution: filteredContributions.reduce(
        (acc, contribution) => {
          const category = contribution.category || 'General';
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
      amountByCategory
    }
  }, [filteredContributions])

  // Callbacks
  const applyFilters = useCallback(() => {
    let result = userHistory?.contributions || []

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim()
      result = result.filter((contribution) => {
        return (
          contribution.user.firstName.toLowerCase().includes(search) ||
          contribution.user.lastName.toLowerCase().includes(search) ||
          (contribution.category && contribution.category.toLowerCase().includes(search)) ||
          (contribution.notes && contribution.notes.toLowerCase().includes(search)) ||
          contribution.paymentMethod.toLowerCase().includes(search)
        )
      })
    }

    if (timeframe !== "all") {
      const now = new Date()
      let startDate

      switch (timeframe) {
        case "3months":
          startDate = subMonths(now, 3)
          break
        case "6months":
          startDate = subMonths(now, 6)
          break
        case "1year":
          startDate = subMonths(now, 12)
          break
      }

      result = result.filter((contribution) => contribution.date >= startDate!)
    }

    if (filters.memberId && filters.memberId !== "all") {
      result = result.filter((contribution) => contribution.user.id.toString() === filters.memberId)
    }

    if (filters.type.length > 0) {
      result = result.filter((contribution) => {
        const category = contribution.category || "General"
        return filters.type.includes(category)
      })
    }

    result = result.filter(
      (contribution) => contribution.amount >= filters.amountRange[0] && contribution.amount <= filters.amountRange[1],
    )

    if (filters.dateRange?.from && filters.dateRange?.to) {
      result = result.filter((contribution) =>
        isWithinInterval(contribution.date, { start: filters.dateRange!.from!, end: filters.dateRange!.to! }),
      )
    }

    result = result.sort((a, b) => {
      const aVal = a[sortColumn]
      const bVal = b[sortColumn]

      if (aVal instanceof Date && bVal instanceof Date) {
        return sortDirection === "asc" ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime()
      }

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal
      }

      const valueA = String(aVal ?? "")
      const valueB = String(bVal ?? "")

      return sortDirection === "asc" ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA)
    })

    setFilteredContributions(result)
  }, [userHistory?.contributions, filters, sortColumn, sortDirection, searchTerm, timeframe])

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
            permission: "contributions.history"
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
    if (userHistory?.contributions) {
      setFilteredContributions(userHistory.contributions)
    }
  }, [userHistory])

  useEffect(() => {
    applyFilters()
  }, [applyFilters])

  const handleSort = (column: keyof Contribution) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const handleExport = () => {
    const csvContent = [
      ["ID", "Member", "Category", "Payment Method", "Amount", "Date"],
      ...filteredContributions.map((contribution) => [
        contribution.id,
        `${contribution.user.firstName} ${contribution.user.lastName}`,
        contribution.category || "General",
        contribution.paymentMethod,
        contribution.amount,
        format(contribution.date, "yyyy-MM-dd"),
       
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `contribution_history_${format(new Date(), "yyyy-MM-dd")}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const totalPages = Math.ceil(filteredContributions.length / itemsPerPage)
  const paginatedContributions = filteredContributions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  )

  const chartData = {
    labels: filteredContributions.map((contribution) => format(contribution.date, "MMM d, yyyy")),
    datasets: [
      {
        label: "Contribution Amount",
        data: filteredContributions.map((contribution) => contribution.amount),
        fill: false,
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.5)",
        tension: 0.2,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Contribution History",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Amount (ZMW)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Date",
        },
      },
    },
  }

  const pieChartData = {
    labels: Object.keys(stats.typeDistribution),
    datasets: [
      {
        data: Object.values(stats.typeDistribution),
        backgroundColor: [
          "rgba(99, 102, 241, 0.7)",
          "rgba(14, 165, 233, 0.7)",
          "rgba(168, 85, 247, 0.7)",
          "rgba(236, 72, 153, 0.7)",
          "rgba(249, 115, 22, 0.7)",
          "rgba(34, 197, 94, 0.7)",
        ],
        borderColor: [
          "rgba(99, 102, 241, 1)",
          "rgba(14, 165, 233, 1)",
          "rgba(168, 85, 247, 1)",
          "rgba(236, 72, 153, 1)",
          "rgba(249, 115, 22, 1)",
          "rgba(34, 197, 94, 1)",
        ],
        borderWidth: 1,
      },
    ],
  }

  const barChartData = {
    labels: Object.keys(stats.amountByCategory),
    datasets: [
      {
        label: "Total Amount",
        data: Object.values(stats.amountByCategory),
        backgroundColor: "rgba(99, 102, 241, 0.7)",
        borderColor: "rgba(99, 102, 241, 1)",
        borderWidth: 1,
      },
    ],
  }

  const handleResetFilters = () => {
    setFilters({
      type: [],
      amountRange: [0, 5000],
      dateRange: undefined,
      memberId: "all",
    })
    setSearchTerm("")
    setTimeframe("all")
  }

  if (isLoading) {
    return<SkeletonLoader/>
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Failed to fetch contribution history. Please try again later.</AlertDescription>
          </Alert>
          <div className="mt-4 flex justify-center">
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!userHistory) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>No Data</AlertTitle>
            <AlertDescription>No contribution history available.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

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
    <Card className="w-full print:shadow-none">
      <CardHeader className="print:hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <CardTitle className="text-2xl font-bold">Contribution History</CardTitle>
            <CardDescription>View and manage all member contributions</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setShowStats(!showStats)}>
              {showStats ? <BarChart3 className="mr-2 h-4 w-4" /> : <LineChart className="mr-2 h-4 w-4" />}
            {showStats ? "Hide" : "Show"} Stats
          </Button>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
            {showStats && (
          <div className="mb-6 print:mb-2">
            <Tabs defaultValue="overview" className="print:hidden">
              <TabsList className="mb-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="trends">Trends</TabsTrigger>
                <TabsTrigger value="distribution">Distribution</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card className="overflow-hidden border-l-4 border-l-primary">
                    <CardContent className="flex items-center p-6">
                      <div className="bg-primary/10 rounded-full p-3 mr-4">
                        <DollarSign className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Contributions</p>
                        <h3 className="text-2xl font-bold">{stats.totalContributions}</h3>
                      </div>
                      </CardContent>
                    </Card>
                  <Card className="overflow-hidden border-l-4 border-l-green-500">
                    <CardContent className="flex items-center p-6">
                      <div className="bg-green-500/10 rounded-full p-3 mr-4">
                        <Calculator className="h-6 w-6 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
                        <h3 className="text-2xl font-bold">ZMW {stats.totalAmount.toLocaleString()}</h3>
                      </div>
                      </CardContent>
                    </Card>
                  <Card className="overflow-hidden border-l-4 border-l-purple-500">
                    <CardContent className="flex items-center p-6">
                      <div className="bg-purple-500/10 rounded-full p-3 mr-4">
                        <ArrowUpRight className="h-6 w-6 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Average Amount</p>
                        <h3 className="text-2xl font-bold">
                          ZMW {stats.averageAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </h3>
                      </div>
                      </CardContent>
                    </Card>
                  <Card className="overflow-hidden border-l-4 border-l-orange-500">
                    <CardContent className="flex items-center p-6">
                      <div className="bg-orange-500/10 rounded-full p-3 mr-4">
                        <PieChart className="h-6 w-6 text-orange-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Categories</p>
                        <h3 className="text-2xl font-bold">{Object.keys(stats.typeDistribution).length}</h3>
                      </div>
                      </CardContent>
                    </Card>
                  </div>
              </TabsContent>
              <TabsContent value="trends">
                  <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Contribution Trends</CardTitle>
                    <CardDescription>Historical contribution amounts over time</CardDescription>
                  </CardHeader>
                    <CardContent className="p-6">
                      <Line data={chartData} options={chartOptions} />
                    </CardContent>
                  </Card>
              </TabsContent>
              <TabsContent value="distribution">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Contribution Categories</CardTitle>
                      <CardDescription>Distribution by category</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                      <Pie data={pieChartData} />
                </CardContent>
              </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Amount by Category</CardTitle>
                      <CardDescription>Total amount contributed per category</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                      <Bar
                        data={barChartData}
                        options={{
                          scales: {
                            y: {
                              beginAtZero: true,
                              title: {
                                display: true,
                                text: "Amount (ZMW)",
                              },
                            },
                          },
                        }}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="space-y-4 mb-6 print:hidden">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search contributions..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={timeframe}
                onValueChange={(value: "all" | "3months" | "6months" | "1year") => setTimeframe(value)}
              >
                <SelectTrigger className="w-[140px]">
                  <Calendar className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                  <SelectItem value="1year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.memberId}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, memberId: value }))}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select a member..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Members</SelectItem>
                  {members?.map((member: Member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.firstName} {member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Filter Contributions</DialogTitle>
                    <DialogDescription>Refine your contribution history view</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label className="mb-2 block">Contribution Types</Label>
                      <div className="flex flex-wrap gap-2">
                        {contributionTypes?.map((type) => (
                          <Badge
                            key={type}
                            variant={filters.type.includes(type) ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => {
                              setFilters((prev) => ({
                                ...prev,
                                type: prev.type.includes(type)
                                  ? prev.type.filter((t) => t !== type)
                                  : [...prev.type, type],
                              }))
                            }}
                          >
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Amount Range (ZMW)</Label>
                      <div className="pt-2 px-1">
                        <Slider
                          defaultValue={filters.amountRange}
                          min={0}
                          max={5000}
                          step={100}
                          onValueChange={(value) =>
                            setFilters((prev) => ({ ...prev, amountRange: value as [number, number] }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm">ZMW {filters.amountRange[0]}</span>
                        <span className="text-sm">ZMW {filters.amountRange[1]}</span>
                      </div>
                    </div>
                    <div>
                      <Label>Date Range</Label>
                      <DateRangePicker
                        date={filters.dateRange}
                        setDate={(date) => {
                          setFilters((prev) => ({ ...prev, dateRange: date }))
                        }}
                      />
                    </div>
                    <div className="flex justify-between pt-4">
                      <Button variant="outline" onClick={handleResetFilters}>
                        Reset Filters
                      </Button>
                      <Button onClick={applyFilters}>Apply Filters</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Active Filters Display */}
          <div className="flex flex-wrap gap-2">
            {searchTerm && (
              <Badge variant="secondary" className="cursor-pointer" onClick={() => setSearchTerm("")}>
                Search: {searchTerm} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {timeframe !== "all" && (
              <Badge variant="secondary" className="cursor-pointer" onClick={() => setTimeframe("all")}>
                {timeframe === "3months" ? "Last 3 Months" : timeframe === "6months" ? "Last 6 Months" : "Last Year"}{" "}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {filters.memberId && filters.memberId !== "all" && members && (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, memberId: "all" }))
                }}
              >
                Member: {members.find((m: Member) => m.id === filters.memberId)?.firstName}{" "}
                {members.find((m: Member) => m.id === filters.memberId)?.lastName} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {filters.type.map((type) => (
              <Badge
                key={type}
                variant="secondary"
                className="cursor-pointer"
                onClick={() => {
                  setFilters((prev) => ({
                    ...prev,
                    type: prev.type.filter((t) => t !== type),
                  }))
                }}
              >
                {type} <X className="ml-1 h-3 w-3" />
              </Badge>
            ))}
            {filters.amountRange[0] > 0 && (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, amountRange: [0, prev.amountRange[1]] }))}
              >
                Min: ZMW {filters.amountRange[0]} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {filters.amountRange[1] < 5000 && (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, amountRange: [prev.amountRange[0], 5000] }))}
              >
                Max: ZMW {filters.amountRange[1]} <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {filters.dateRange && (
              <Badge
                variant="secondary"
                className="cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, dateRange: undefined }))}
              >
                {format(filters.dateRange.from!, "MMM d, yyyy")} - {format(filters.dateRange.to!, "MMM d, yyyy")}{" "}
                <X className="ml-1 h-3 w-3" />
              </Badge>
            )}
            {(searchTerm ||
              timeframe !== "all" ||
              filters.memberId !== "all" ||
              filters.type.length > 0 ||
              filters.amountRange[0] > 0 ||
              filters.amountRange[1] < 5000 ||
              filters.dateRange) && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters} className="h-7">
                Clear All
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="table" value={activeTab} onValueChange={setActiveTab} className="print:hidden">
          <TabsList className="mb-4">
            <TabsTrigger value="table">Table View</TabsTrigger>
            <TabsTrigger value="cards">Card View</TabsTrigger>
          </TabsList>
          <TabsContent value="table">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("user")}>
                      User{" "}
                      {sortColumn === "user" && (
                        <ChevronUp
                          className={cn("inline h-4 w-4", {
                            "rotate-180": sortDirection === "desc",
                          })}
                        />
                      )}
                    </TableHead>
                    <TableHead className="cursor-pointer">
                      Email
                    </TableHead>
                    <TableHead className="cursor-pointer w-[150px]" onClick={() => handleSort("category")}>
                      Category{" "}
                      {sortColumn === "category" && (
                        <ChevronUp
                          className={cn("inline h-4 w-4", {
                            "rotate-180": sortDirection === "desc",
                          })}
                        />
                      )}
                    </TableHead>
                    <TableHead className="cursor-pointer w-[150px]">Payment Method</TableHead>
                    <TableHead className="cursor-pointer text-right" onClick={() => handleSort("amount")}>
                      Amount{" "}
                      {sortColumn === "amount" && (
                        <ChevronUp
                          className={cn("inline h-4 w-4", {
                            "rotate-180": sortDirection === "desc",
                          })}
                        />
                      )}
                    </TableHead>
                    <TableHead className="cursor-pointer w-[120px]" onClick={() => handleSort("date")}>
                      Date{" "}
                      {sortColumn === "date" && (
                        <ChevronUp
                          className={cn("inline h-4 w-4", {
                            "rotate-180": sortDirection === "desc",
                          })}
                        />
                      )}
                    </TableHead>
                    <TableHead className="min-w-[150px]">Allocations</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedContributions.length > 0 ? (
                    paginatedContributions.map((contribution) => (
                    <TableRow key={contribution.id}>
                      <TableCell>
                          <Badge variant="outline">
                            {contribution.user.firstName} {contribution.user.lastName}
                          </Badge>
                      </TableCell>
                      <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {contribution.user.email}
                          </span>
                      </TableCell>
                      <TableCell>
                          <Badge variant="secondary" className="font-medium">
                            {contribution.category || "General"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">{contribution.paymentMethod}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-1">
                          <span className="font-medium">ZMW {contribution.amount.toFixed(2)}</span>
                          </div>
                        </TableCell>
                        <TableCell>{format(contribution.date, "MMM dd, yyyy")}</TableCell>
                        <TableCell>
                          {contribution.allocations && contribution.allocations.length > 0 ? (
                            <div className="space-y-1">
                              {contribution.allocations.slice(0, 2).map((allocation, index) => (
                                <div key={index} className="flex justify-between text-xs">
                                  <span>{allocation.month}:</span>
                                  <span className="font-medium">ZMW {allocation.amount.toFixed(2)}</span>
                                </div>
                              ))}
                              {contribution.allocations.length > 2 && (
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Badge variant="outline" className="text-xs cursor-pointer">
                                      +{contribution.allocations.length - 2} more
                                    </Badge>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-60 p-0">
                                    <div className="p-3 border-b">
                                      <h4 className="font-medium">All Allocations</h4>
                                    </div>
                                    <ScrollArea className="h-[200px] p-3">
                                      <div className="space-y-2">
                                        {contribution.allocations.map((allocation, index) => (
                                          <div
                                            key={index}
                                            className="flex justify-between text-sm border-b pb-1 last:border-0"
                                          >
                                            <span>{allocation.month}</span>
                                            <span className="font-medium">ZMW {allocation.amount.toFixed(2)}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </ScrollArea>
                                  </PopoverContent>
                                </Popover>
                          )}
                        </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">No allocations</span>
                          )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setSelectedContribution(contribution)}
                                >
                                  <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                              <DialogHeader>
                                <DialogTitle>Contribution Details</DialogTitle>
                                <DialogDescription>
                                  Detailed information about the selected contribution.
                                </DialogDescription>
                              </DialogHeader>
                              {selectedContribution && (
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="member-name" className="text-right">
                                        Member
                                      </Label>
                                      <div id="member-name" className="col-span-3">
                                        <Badge variant="outline">
                                          {selectedContribution.user.firstName}{" "}
                                          {selectedContribution.user.lastName}
                                        </Badge>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="member-email" className="text-right">
                                        Email
                                      </Label>
                                      <div id="member-email" className="col-span-3">
                                        {selectedContribution.user.email}
                                      </div>
                                    </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="contribution-type" className="text-right">
                                        Category
                                    </Label>
                                    <div id="contribution-type" className="col-span-3">
                                        <Badge variant="secondary">{selectedContribution.category || 'General'}</Badge>
                                        <p className="text-sm text-muted-foreground mt-1">
                                          Payment Method: {selectedContribution.paymentMethod}
                                        </p>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="amount" className="text-right">
                                      Amount
                                    </Label>
                                    <div id="amount" className="col-span-3">
                                      ZMW {selectedContribution.amount.toFixed(2)}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="contribution-date" className="text-right">
                                      Date
                                    </Label>
                                      <div id="contribution-date" className="col-span-3">
                                        {format(selectedContribution.date, "MMMM dd, yyyy")}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="contribution-allocations" className="text-right">
                                        Allocations
                                    </Label>
                                      <div id="contribution-allocations" className="col-span-3">
                                        {selectedContribution.allocations && selectedContribution.allocations.length > 0 ? (
                                          <div className="space-y-2">
                                            {selectedContribution.allocations.map((allocation, index) => (
                                              <div key={index} className="flex justify-between text-sm border-b pb-1">
                                                <span>{allocation.month}</span>
                                                <span className="font-medium">ZMW {allocation.amount.toFixed(2)}</span>
                                    </div>
                                            ))}
                                  </div>
                                        ) : (
                                          <span className="text-sm text-muted-foreground">No allocations</span>
                                        )}
                                </div>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="contribution-notes" className="text-right">
                                        Notes
                                      </Label>
                                      <div id="contribution-notes" className="col-span-3">
                                        {selectedContribution.notes || (
                                          <span className="text-muted-foreground">No notes provided</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setSelectedContribution(null)}>
                                    Close
                                  </Button>
                                </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </TableCell>
                    </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground">
                          <FileText className="h-8 w-8 mb-2" />
                          <p>No contributions found</p>
                          <p className="text-sm">Try adjusting your filters</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          <TabsContent value="cards">
            {paginatedContributions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedContributions.map((contribution) => (
                  <Card key={contribution.id} className="overflow-hidden">
                    <CardHeader className="pb-2 pt-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-base">
                            {contribution.user.firstName} {contribution.user.lastName}
                          </CardTitle>
                          <CardDescription>{format(contribution.date, "MMMM dd, yyyy")}</CardDescription>
                        </div>
                        <Badge variant="secondary" className="font-medium">
                          {contribution.category || "General"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-muted-foreground">Amount</span>
                        <span className="text-lg font-bold">ZMW {contribution.amount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-muted-foreground">Payment Method</span>
                        <span>{contribution.paymentMethod}</span>
                      </div>
                      {contribution.allocations && contribution.allocations.length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-sm font-medium mb-1">Allocations</h4>
                          <div className="space-y-1 max-h-20 overflow-y-auto">
                            {contribution.allocations.map((allocation, index) => (
                              <div key={index} className="flex justify-between text-xs">
                                <span>{allocation.month}</span>
                                <span>ZMW {allocation.amount.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="pt-2 pb-4 flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedContribution(contribution)}>
                        <FileText className="h-3.5 w-3.5 mr-1" />
                        View
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="h-40">
                <CardContent className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <FileText className="h-8 w-8 mb-2" />
                  <p>No contributions found</p>
                  <p className="text-sm">Try adjusting your filters</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Print View */}
        <div className="hidden print:block">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold">Contribution History Report</h1>
            <p className="text-muted-foreground">Generated on {format(new Date(), "MMMM dd, yyyy")}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold mb-2">Summary</h2>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Total Contributions:</span>
                  <span className="font-medium">{stats.totalContributions}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Amount:</span>
                  <span className="font-medium">ZMW {stats.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average Amount:</span>
                  <span className="font-medium">
                    ZMW {stats.averageAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-lg font-semibold mb-2">Applied Filters</h2>
              <div className="space-y-1 text-sm">
                {filters.memberId && filters.memberId !== "all" && members && (
                  <div>
                    Member: {members.find((m: Member) => m.id === filters.memberId)?.firstName}{" "}
                    {members.find((m: Member) => m.id === filters.memberId)?.lastName}
                  </div>
                )}
                {filters.type.length > 0 && <div>Categories: {filters.type.join(", ")}</div>}
                {(filters.amountRange[0] > 0 || filters.amountRange[1] < 5000) && (
                  <div>
                    Amount Range: ZMW {filters.amountRange[0]} - ZMW {filters.amountRange[1]}
                  </div>
                )}
                {filters.dateRange && (
                  <div>
                    Date Range: {format(filters.dateRange.from!, "MMM d, yyyy")} -{" "}
                    {format(filters.dateRange.to!, "MMM d, yyyy")}
                  </div>
                )}
                {timeframe !== "all" && (
                  <div>
                    Timeframe:{" "}
                    {timeframe === "3months"
                      ? "Last 3 Months"
                      : timeframe === "6months"
                        ? "Last 6 Months"
                        : "Last Year"}
                  </div>
                )}
              </div>
            </div>
          </div>

          <table className="min-w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="py-2 px-4 text-left">Member</th>
                <th className="py-2 px-4 text-left">Category</th>
                <th className="py-2 px-4 text-left">Payment Method</th>
                <th className="py-2 px-4 text-right">Amount</th>
                <th className="py-2 px-4 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredContributions.map((contribution) => (
                <tr key={contribution.id} className="border-b">
                  <td className="py-2 px-4">
                    {contribution.user.firstName} {contribution.user.lastName}
                  </td>
                  <td className="py-2 px-4">{contribution.category || "General"}</td>
                  <td className="py-2 px-4">{contribution.paymentMethod}</td>
                  <td className="py-2 px-4 text-right">ZMW {contribution.amount.toFixed(2)}</td>
                  <td className="py-2 px-4">{format(contribution.date, "MMM dd, yyyy")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between space-x-2 py-4 print:hidden">
              <div className="flex-1 text-sm text-muted-foreground">
                {filteredContributions.length} contribution(s) found.
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-sm font-medium">
              Page {currentPage} of {totalPages || 1}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
                </div>
              </CardContent>
      <CardFooter className="flex justify-between print:hidden">
        <div className="flex items-center space-x-2">
          <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Items per page" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 per page</SelectItem>
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="20">20 per page</SelectItem>
              <SelectItem value="50">50 per page</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

