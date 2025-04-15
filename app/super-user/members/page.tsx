"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MembersDataTable } from "@/components/members/members-data-table"
import { MembersOverview } from "@/components/members/members-overview"
import { MembersFilters } from "@/components/members/members-filters"
import { MembersBulkActions } from "@/components/members/members-bulk-actions"
import { Badge } from "@/components/ui/badge"
import { Download, Filter, RefreshCw, Search, SlidersHorizontal, UserPlus } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { useQuery } from "@tanstack/react-query"

interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  status: string
  joinedDate: string
}

export default function MembersPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedTab, setSelectedTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)

  const { data: members = [], isLoading: isLoadingMembers } = useQuery<Member[]>({
    queryKey: ['members'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/members')
      if (!response.ok) {
        throw new Error('Failed to fetch members')
      }
      return response.json()
    }
  })

  // Calculate member counts for each status
  const totalMembers = members.length
  const approvedMembers = members.filter(member => member.status === 'APPROVED').length
  const pendingMembers = members.filter(member => member.status === 'PENDING').length
  const bannedMembers = members.filter(member => member.status === 'BANNED').length
  const rejectedMembers = members.filter(member => member.status === 'REJECTED').length

  const refreshData = () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      toast.success("Member data refreshed")
      setIsLoading(false)
    }, 1000)
  }

  const handleAddMember = () => {
    router.push("/super-user/members/add")
  }

  const handleExport = () => {
    toast.success("Exporting member data...")
    // Implement export functionality
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Searching for "${searchQuery}"`)
    // Implement search functionality
  }

  const handleTabChange = (value: string) => {
    setSelectedTab(value)
    setSelectedMembers([])
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    setSelectedMembers([])
  }

  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(Number.parseInt(value))
    setCurrentPage(1)
    setSelectedMembers([])
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Members</h1>
          <p className="text-muted-foreground">Manage and monitor all members in the system</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={refreshData} disabled={isLoading}>
            {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
          <Button onClick={handleAddMember}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Member
          </Button>
        </div>
      </div>

      <MembersOverview />

      <div className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Tabs defaultValue="all" className="w-full" onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-5 md:w-auto">
              <TabsTrigger value="all">
                All
                <Badge variant="secondary" className="ml-2">
                  {isLoadingMembers ? "..." : totalMembers}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="APPROVED">
                Approved
                <Badge variant="secondary" className="ml-2">
                  {isLoadingMembers ? "..." : approvedMembers}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="PENDING">
                Pending
                <Badge variant="secondary" className="ml-2">
                  {isLoadingMembers ? "..." : pendingMembers}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="BANNED">
                Banned
                <Badge variant="secondary" className="ml-2">
                  {isLoadingMembers ? "..." : bannedMembers}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="REJECTED">
                Rejected
                <Badge variant="secondary" className="ml-2">
                  {isLoadingMembers ? "..." : rejectedMembers}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name, email, ID..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="submit" variant="ghost" size="sm" className="absolute right-0 top-0 h-9">
              Search
            </Button>
          </form>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsFiltersOpen(!isFiltersOpen)}>
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="10 per page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 per page</SelectItem>
                <SelectItem value="20">20 per page</SelectItem>
                <SelectItem value="50">50 per page</SelectItem>
                <SelectItem value="100">100 per page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isFiltersOpen && (
          <Card className="border shadow-sm">
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Advanced Filters</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setIsFiltersOpen(false)}>
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Hide Filters
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <MembersFilters />
            </CardContent>
          </Card>
        )}

        {selectedMembers.length > 0 && (
          <MembersBulkActions selectedCount={selectedMembers.length} onClearSelection={() => setSelectedMembers([])} />
        )}

        <Card className="border shadow-sm">
          <CardContent className="p-0">
            <MembersDataTable
              selectedTab={selectedTab}
              searchQuery={searchQuery}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              selectedMembers={selectedMembers}
              setSelectedMembers={setSelectedMembers}
            />
          </CardContent>
          <CardFooter className="flex items-center justify-between border-t p-4">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-medium">10</span> of <span className="font-medium">248</span> members
            </div>
            <div className="flex items-center space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium">Rows per page</p>
                <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                  <SelectTrigger className="h-8 w-[70px]">
                    <SelectValue placeholder={itemsPerPage.toString()} />
                  </SelectTrigger>
                  <SelectContent side="top">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex w-[100px] items-center justify-center text-sm font-medium">
                Page {currentPage} of 25
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <span className="sr-only">Go to previous page</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === 25}
                >
                  <span className="sr-only">Go to next page</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Button>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

