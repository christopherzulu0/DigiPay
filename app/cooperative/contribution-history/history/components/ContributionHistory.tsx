"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import type {
  Contribution,
  ContributionFilter,
  ContributionStats,
  ContributionHistoryResponse
} from "../types/contribution"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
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
  ArrowDownRight,
  TrendingUp,
  Filter,
  Loader2,
} from "lucide-react"
import { format, isWithinInterval } from "date-fns"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

export function ContributionHistory() {
  const queryClient = useQueryClient()
  
  const { data: userHistory, isLoading, error } = useQuery<ContributionHistoryResponse>({
    queryKey: ['contributionHistory'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/cooperative/contributions/history')
        return {
          contributions: response.data.contributions.map((contribution: Contribution) => ({
            ...contribution,
            date: new Date(contribution.date)
          }))
        }
      } catch (error) {
        console.error('Error fetching contribution history:', error)
        throw error
      }
    }
  })

  const [filteredContributions, setFilteredContributions] = useState<Contribution[]>([])
  const [filters, setFilters] = useState<ContributionFilter>({
    type: [],
    amountRange: [0, 5000],
    dateRange: undefined,
  })
  const [sortColumn, setSortColumn] = useState<keyof Contribution>("date")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null)
  const [showStats, setShowStats] = useState(false)

  const contributionTypes = useMemo(() => {
    if (!userHistory?.contributions) return []
    return Array.from(new Set(userHistory.contributions.map((contribution: Contribution) => contribution.type)))
  }, [userHistory?.contributions])

  const stats: ContributionStats = useMemo(() => {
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
          acc[contribution.type] = (acc[contribution.type] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      ),
    }
  }, [filteredContributions])

  const applyFilters = useCallback(() => {
    let result = userHistory?.contributions || []

    // Apply type filter
    if (filters.type.length > 0) {
      result = result.filter((contribution) => filters.type.includes(contribution.type))
    }

    // Apply amount range filter
    result = result.filter(
      (contribution) => contribution.amount >= filters.amountRange[0] && contribution.amount <= filters.amountRange[1],
    )

    // Apply date range filter
    if (filters.dateRange?.from && filters.dateRange?.to) {
      result = result.filter((contribution) =>
        isWithinInterval(contribution.date, { start: filters.dateRange!.from!, end: filters.dateRange!.to! }),
      )
    }

    // Apply sorting
    result = result.sort((a, b) => {
      const aValue = a[sortColumn]
      const bValue = b[sortColumn]
      
      if (aValue === null || aValue === undefined) return 1
      if (bValue === null || bValue === undefined) return -1
      
      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1
      return 0
    })

    setFilteredContributions(result)
  }, [userHistory?.contributions, filters, sortColumn, sortDirection])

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
      ["ID", "Type", "Amount", "Date", "Description"],
      ...filteredContributions.map((contribution) => [
        contribution.id,
        contribution.type,
        contribution.amount,
        format(contribution.date, "yyyy-MM-dd"),
        contribution.notes || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "contribution_history.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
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
        borderColor: "rgb(75, 192, 192)",
        tension: 0.1,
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
          text: "Amount ($)",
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

  // if (isLoading) {
  //   return (
  //     <Card className="w-full">
  //       <CardContent className="flex items-center justify-center p-8">
  //         <div className="flex items-center space-x-2">
  //           <Loader2 className="h-8 w-8 animate-spin" />
  //           <span>Loading contributions...</span>
  //         </div>
  //       </CardContent>
  //     </Card>
  //   )
  // }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Failed to fetch contribution history. Please try again later.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (!userHistory) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <Alert>
            <AlertTitle>No Data</AlertTitle>
            <AlertDescription>No contribution history available.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl">Contribution History</CardTitle>
            <CardDescription>
              View all contributions
            </CardDescription>
          </div>
          <Button variant="outline" onClick={() => setShowStats(!showStats)}>
            {showStats ? "Hide" : "Show"} Stats
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="history" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="filters">Filters</TabsTrigger>
          </TabsList>
          <TabsContent value="history" className="mt-4">
            {showStats && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Contribution Statistics</CardTitle>
                  <CardDescription>Overview of your contribution history</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center p-6">
                        <DollarSign className="h-12 w-12 text-blue-500 mb-2" />
                        <CardTitle className="text-2xl font-bold">{stats.totalContributions}</CardTitle>
                        <CardDescription>Total Contributions</CardDescription>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center p-6">
                        <Calculator className="h-12 w-12 text-green-500 mb-2" />
                        <CardTitle className="text-2xl font-bold">ZMW {stats.totalAmount.toLocaleString()}</CardTitle>
                        <CardDescription>Total Amount</CardDescription>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center p-6">
                        <ArrowUpRight className="h-12 w-12 text-purple-500 mb-2" />
                        <CardTitle className="text-2xl font-bold">ZMW {stats.averageAmount.toLocaleString()}</CardTitle>
                        <CardDescription>Average Amount</CardDescription>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center p-6">
                        <TrendingUp className="h-12 w-12 text-orange-500 mb-2" />
                        <CardTitle className="text-2xl font-bold">
                          {Object.keys(stats.typeDistribution).length}
                        </CardTitle>
                        <CardDescription>Contribution Types</CardDescription>
                      </CardContent>
                    </Card>
                  </div>
                  <Card>
                    <CardContent className="p-6">
                      <Line data={chartData} options={chartOptions} />
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            )}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("type")}>
                      User
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("type")}>
                      Type
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("amount")}>
                      Amount
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("date")}>
                      Date
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => handleSort("notes")}>
                      Description
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedContributions.map((contribution) => (
                    <TableRow key={contribution.id}>
                      <TableCell>
                        <Badge variant="outline">{contribution.user.firstName}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{contribution.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span className="font-medium">ZMW {contribution.amount.toFixed(2)}</span>
                          {contribution.amount > stats.averageAmount ? (
                            <ArrowUpRight className="ml-2 h-4 w-4 text-green-500" />
                          ) : (
                            <ArrowDownRight className="ml-2 h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{format(contribution.date, "MMM d, yyyy")}</TableCell>
                      <TableCell>{contribution.notes}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" onClick={() => setSelectedContribution(contribution)}>
                                View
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
                                    <Label htmlFor="contribution-type" className="text-right">
                                      Type
                                    </Label>
                                    <div id="contribution-type" className="col-span-3">
                                      <Badge variant="outline">{selectedContribution.type}</Badge>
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
                                    <Label htmlFor="date" className="text-right">
                                      Date
                                    </Label>
                                    <div id="date" className="col-span-3">
                                      {format(selectedContribution.date, "MMMM d, yyyy")}
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="description" className="text-right">
                                      Description
                                    </Label>
                                    <div id="description" className="col-span-3">
                                      {selectedContribution.notes}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between space-x-2 py-4">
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
                  Page {currentPage} of {totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="filters" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Filter Contributions</CardTitle>
                <CardDescription>Refine your contribution history view</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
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
                            type: prev.type.includes(type) ? prev.type.filter((t) => t !== type) : [...prev.type, type],
                          }))
                        }}
                      >
                        {type}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Amount Range</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.amountRange[0]}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, amountRange: [Number(e.target.value), prev.amountRange[1]] }))
                      }
                      className="w-24"
                    />
                    <span>to</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.amountRange[1]}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, amountRange: [prev.amountRange[0], Number(e.target.value)] }))
                      }
                      className="w-24"
                    />
                  </div>
                </div>
                <div>
                  <Label>Date Range</Label>
                  <DatePickerWithRange date={filters.dateRange} setDate={(date) => {
                    setFilters(prev => ({ ...prev, dateRange: date }))
                  }} />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setFilters({ type: [], amountRange: [0, 5000], dateRange: undefined })}
                >
                  Reset Filters
                </Button>
                <Button onClick={applyFilters}>Apply Filters</Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex items-center space-x-2">
          <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Items per page" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 per page</SelectItem>
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="20">20 per page</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </CardFooter>
    </Card>
  )
}

