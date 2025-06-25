"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { MoreHorizontal, Search, Filter, Download, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import * as XLSX from 'xlsx'

interface GroupContributionsProps {
  id: string
}

interface ContributionData {
  contributionTrends: Array<{
    month: string
    contributions: number
  }>
  disbursementData: Array<{
    month: string
    loans: number
    savings: number
  }>
  totalContributions: number
  thisMonthContributions: number
  totalDisbursed: number
  recentContributions: Array<{
    id: string
    member: string
    amount: number
    date: string
    category: string
    status: string
  }>
  cooperativeName: string
}

export function GroupContributions({ id }: GroupContributionsProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [data, setData] = useState<ContributionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState<number | "all">(10)
  const { toast } = useToast()

  const exportToExcel = () => {
    if (!data) return

    try {
      // Prepare data for export
      const exportData = data.recentContributions.map(contribution => ({
        Member: contribution.member,
        Amount: `ZMW ${contribution.amount.toLocaleString()}`,
        Date: contribution.date,
        Category: contribution.category,
        Status: contribution.status.charAt(0).toUpperCase() + contribution.status.slice(1)
      }))

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(exportData)

      // Create workbook
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Contributions')

      // Generate filename with cooperative name and date
      const filename = `${data.cooperativeName.replace(/\s+/g, '_')}_contributions_${new Date().toISOString().split('T')[0]}.xlsx`

      // Write file and download
      XLSX.writeFile(wb, filename)

      toast({
        title: "Export Successful",
        description: "Contributions data has been exported to Excel",
      })
    } catch (error) {
      console.error('Error exporting data:', error)
      toast({
        title: "Export Failed",
        description: "Failed to export contributions data",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Check if id is valid
        if (!id) {
          console.error("No cooperative ID provided")
          toast({
            title: "Error",
            description: "No cooperative ID provided",
            variant: "destructive",
          })
          setLoading(false)
          return
        }

        console.log("Fetching contributions for cooperativeId:", id)
        const response = await fetch(`/api/cooperative/contributions?cooperativeId=${id}`)
        if (!response.ok) {
          throw new Error('Failed to fetch contribution statistics')
        }
        const result = await response.json()
        console.log("API Response:", result)

        // Check if the result is an error message
        if (result.error) {
          console.error("API returned an error:", result.error)
          toast({
            title: "Error",
            description: result.error,
            variant: "destructive",
          })
          setLoading(false)
          return
        }

        // Check if the result is an empty array or contains a placeholder
        if (Array.isArray(result) && (result.length === 0 || (result.length === 1 && result[0]._isEmpty))) {
          console.log("API returned an empty array or placeholder for contributions")

          // Get cooperative name from placeholder if available
          let cooperativeName = `Cooperative ${id}`
          if (result.length === 1 && result[0].cooperative && result[0].cooperative.name) {
            cooperativeName = result[0].cooperative.name
          }

          // Create an empty data structure
          setData({
            contributionTrends: [],
            disbursementData: [],
            totalContributions: 0,
            thisMonthContributions: 0,
            totalDisbursed: 0,
            recentContributions: [],
            cooperativeName
          })
          setLoading(false)
          return
        }

        // Transform the API response to match the expected ContributionData structure
        if (Array.isArray(result)) {
          // Calculate total contributions
          const totalContributions = result.reduce((sum, item) => sum + (item.amount || 0), 0)

          // Get current month contributions
          const currentDate = new Date()
          const currentMonth = currentDate.getMonth()
          const currentYear = currentDate.getFullYear()
          const thisMonthContributions = result.reduce((sum, item) => {
            try {
              if (item.contributionDate) {
                const contributionDate = new Date(item.contributionDate)
                if (!isNaN(contributionDate.getTime()) &&
                    contributionDate.getMonth() === currentMonth &&
                    contributionDate.getFullYear() === currentYear) {
                  return sum + (item.amount || 0)
                }
              }
              return sum
            } catch (error) {
              console.error("Error processing contribution date for monthly calculation:", error)
              return sum
            }
          }, 0)

          // Create contribution trends (monthly data)
          const trendMap = new Map()
          result.forEach(item => {
            try {
              if (item.contributionDate) {
                const date = new Date(item.contributionDate)
                if (!isNaN(date.getTime())) {
                  const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`
                  const currentAmount = trendMap.get(monthYear) || 0
                  trendMap.set(monthYear, currentAmount + (item.amount || 0))
                }
              }
            } catch (error) {
              console.error("Error processing contribution date:", error)
            }
          })

          const contributionTrends = Array.from(trendMap.entries()).map(([month, contributions]) => ({
            month,
            contributions
          })).sort((a, b) => {
            // Sort by date (assuming format is "MMM YYYY")
            const [monthA, yearA] = a.month.split(' ')
            const [monthB, yearB] = b.month.split(' ')
            return new Date(`${monthA} 1, ${yearA}`).getTime() - new Date(`${monthB} 1, ${yearB}`).getTime()
          })

          // Create recent contributions in the expected format
          const recentContributions = result
            .filter(item => !item._isEmpty) // Filter out placeholder items
            .map(item => {
              try {
                let dateStr = 'N/A'
                if (item.contributionDate) {
                  const date = new Date(item.contributionDate)
                  if (!isNaN(date.getTime())) {
                    dateStr = date.toLocaleDateString()
                  }
                }

                return {
                  id: item.id || `temp-${Math.random().toString(36).substr(2, 9)}`,
                  member: item.user ? `${item.user.firstName || ''} ${item.user.lastName || ''}`.trim() || 'Unknown Member' : 'Unknown Member',
                  amount: typeof item.amount === 'number' ? item.amount : 0,
                  date: dateStr,
                  category: item.category || 'General',
                  status: item.status ? item.status.toLowerCase() : 'pending'
                }
              } catch (error) {
                console.error("Error processing contribution item:", error)
                // Return a fallback object if there's an error
                return {
                  id: `error-${Math.random().toString(36).substr(2, 9)}`,
                  member: 'Error Processing Member',
                  amount: 0,
                  date: 'Error',
                  category: 'Error',
                  status: 'error'
                }
              }
            })

          // Create a placeholder for disbursement data
          // In a real app, this would come from another API or be calculated
          const disbursementData = contributionTrends.map(item => ({
            month: item.month,
            loans: 0, // Placeholder
            savings: 0 // Placeholder
          }))

          // Try to extract cooperative name from the first item if available
          let cooperativeName = "Cooperative"
          if (result.length > 0 && result[0].cooperative && result[0].cooperative.name) {
            cooperativeName = result[0].cooperative.name
          } else if (id) {
            cooperativeName = `Cooperative ${id}`
          }

          // Create the transformed data object
          const transformedData: ContributionData = {
            contributionTrends,
            disbursementData,
            totalContributions,
            thisMonthContributions,
            totalDisbursed: 0, // Placeholder
            recentContributions,
            cooperativeName
          }

          console.log("Transformed Data:", transformedData)
          setData(transformedData)
        } else {
          // If the result is not an array, just set it as is
          setData(result)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        toast({
          title: "Error",
          description: "Failed to load contribution statistics",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast, id])

  const filteredContributions = data?.recentContributions?.filter(
    (contribution) =>
      contribution.member.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (statusFilter === "all" || contribution.status.toLowerCase() === statusFilter.toLowerCase()),
  ) || []

  // Calculate pagination
  const isShowAll = itemsPerPage === "all"
  const totalPages = isShowAll ? 1 : Math.ceil(filteredContributions.length / Number(itemsPerPage))
  const startIndex = isShowAll ? 0 : (currentPage - 1) * Number(itemsPerPage)
  const endIndex = isShowAll ? filteredContributions.length : startIndex + Number(itemsPerPage)
  const currentContributions = filteredContributions.slice(startIndex, endIndex)

  // Handle page changes
  const goToPage = (page: number) => {
    if (page < 1) page = 1
    if (page > totalPages) page = totalPages
    setCurrentPage(page)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Contribution Trends</CardTitle>
              <CardDescription>Monthly contribution amounts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Disbursement Categories</CardTitle>
              <CardDescription>Breakdown of disbursements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Contribution Statistics</CardTitle>
            <CardDescription>Key metrics about group contributions</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-1">
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                <div className="h-8 w-16 bg-muted animate-pulse rounded" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contribution Trends</CardTitle>
            <CardDescription>Monthly contribution amounts</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.contributionTrends || []}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`ZMW ${value}`, "Contributions"]} />
                <Bar dataKey="contributions" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Disbursement Categories</CardTitle>
            <CardDescription>Breakdown of disbursements</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.disbursementData || []}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`ZMW ${value}`, ""]} />
                <Bar dataKey="loans" name="Loans" fill="#8884d8" stackId="a" />
                <Bar dataKey="savings" name="Savings" fill="#82ca9d" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contribution Statistics</CardTitle>
          <CardDescription>Key metrics about group contributions</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Contributions</p>
            <p className="text-2xl font-bold">ZMW {data?.totalContributions?.toLocaleString() || 0}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">This Month</p>
            <p className="text-2xl font-bold">ZMW {data?.thisMonthContributions?.toLocaleString() || 0}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Avg. Per Member</p>
            <p className="text-2xl font-bold">ZMW {((data?.totalContributions || 0) / (data?.recentContributions?.length || 1))?.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Disbursed</p>
            <p className="text-2xl font-bold">ZMW {data?.totalDisbursed?.toLocaleString() || 0}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Contributions</CardTitle>
          <CardDescription>View and manage contributions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search contributions..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Approved Contributions</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={exportToExcel}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentContributions.length > 0 ? (
                  currentContributions.map((contribution) => (
                    <TableRow key={contribution.id}>
                      <TableCell className="font-medium">{contribution.member}</TableCell>
                      <TableCell>ZMW {contribution.amount.toLocaleString()}</TableCell>
                      <TableCell>{contribution.date}</TableCell>
                      <TableCell>{contribution.category}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            contribution.status.toLowerCase() === "approved"
                              ? "default"
                              : contribution.status.toLowerCase() === "pending"
                                ? "outline"
                                : "destructive"
                          }
                        >
                          {contribution.status.charAt(0).toUpperCase() + contribution.status.slice(1).toLowerCase()}
                        </Badge>
                      </TableCell>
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
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            {contribution.status.toLowerCase() === "pending" && (
                              <>
                                <DropdownMenuItem>Approve</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">Reject</DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <p className="text-muted-foreground">No approved contributions found</p>
                        <p className="text-sm text-muted-foreground">There are no approved contributions to display for this cooperative.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {filteredContributions.length > 0 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                {itemsPerPage === "all"
                  ? `Showing all ${filteredContributions.length} entries`
                  : `Showing ${startIndex + 1} to ${Math.min(endIndex, filteredContributions.length)} of ${filteredContributions.length} entries`}
              </div>
              {itemsPerPage !== "all" && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      // Show pages around current page
                      let pageToShow: number
                      if (totalPages <= 5) {
                        pageToShow = i + 1
                      } else if (currentPage <= 3) {
                        pageToShow = i + 1
                      } else if (currentPage >= totalPages - 2) {
                        pageToShow = totalPages - 4 + i
                      } else {
                        pageToShow = currentPage - 2 + i
                      }

                      return (
                        <Button
                          key={pageToShow}
                          variant={currentPage === pageToShow ? "default" : "outline"}
                          size="sm"
                          className="w-8 h-8 mx-1"
                          onClick={() => goToPage(pageToShow)}
                        >
                          {pageToShow}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(value) => {
                    setItemsPerPage(value === "all" ? "all" : Number(value))
                    setCurrentPage(1) // Reset to first page when changing items per page
                  }}
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue placeholder="Per page" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 per page</SelectItem>
                    <SelectItem value="10">10 per page</SelectItem>
                    <SelectItem value="20">20 per page</SelectItem>
                    <SelectItem value="50">50 per page</SelectItem>
                    <SelectItem value="all">Show All</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
