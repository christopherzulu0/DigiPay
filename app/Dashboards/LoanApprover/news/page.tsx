"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Filter, Search, ChevronLeft, ChevronRight, Eye } from "lucide-react"
import { format } from "date-fns"
import { Skeleton } from "@/components/ui/skeleton"

interface Announcement {
  id: number
  title: string
  content: string
  createdAt: string
  author: {
    name: string
    avatar?: string
  }
  cooperative: {
    name: string
  }
}

export default function AnnouncementsPage() {
  const router = useRouter()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentTab, setCurrentTab] = useState("all")

  // Pagination state
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [pageSize, setPageSize] = useState(9)

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        setLoading(true)
        setError(null) // Clear any previous errors

        console.log(
          `Fetching announcements: /api/cooperative/announcements?page=${page}&pageSize=${pageSize}&tab=${currentTab}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`,
        )

        const response = await fetch(
          `/api/cooperative/announcements?page=${page}&pageSize=${pageSize}&tab=${currentTab}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ""}`,
        )

        if (!response.ok) {
          const errorText = await response.text()
          console.error(`Error response: ${response.status}`, errorText)
          throw new Error(`Error fetching announcements: ${response.status} - ${errorText}`)
        }

        const result = await response.json()
        console.log("Announcements result:", result)

        const { data, pagination } = result

        // Transform the data to match our Announcement interface if needed
        const formattedAnnouncements = data.map((item: any) => ({
          id: item.id,
          title: item.title,
          content: item.content,
          createdAt: item.createdAt,
          author: {
            name: item.author ? `${item.author.firstName} ${item.author.lastName}` : "Unknown",
            avatar: item.author?.avatar || undefined,
          },
          cooperative: {
            name: item.cooperative?.name || "General",
          },
        }))

        setAnnouncements(formattedAnnouncements)
        setTotalPages(pagination.totalPages)
      } catch (error) {
        console.error("Error in fetchAnnouncements:", error)
        setError(error instanceof Error ? error.message : "An unknown error occurred")
        setAnnouncements([])
      } finally {
        setLoading(false)
      }
    }

    fetchAnnouncements()
  }, [page, pageSize, currentTab, searchTerm])

  // Handle tab change
  const handleTabChange = (value: string) => {
    setCurrentTab(value)
    setPage(1) // Reset to first page when changing tabs
  }

  // Handle search with debounce
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    setPage(1) // Reset to first page when searching
  }

  // Pagination controls
  const goToNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1)
    }
  }

  const goToPrevPage = () => {
    if (page > 1) {
      setPage(page - 1)
    }
  }

  // Navigate to announcement detail
  const viewAnnouncementDetail = (id: number) => {
    router.push(`/Dashboards/Member/news/${id}`)
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Announcements</h1>
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search announcements..."
              className="w-full sm:w-[250px] pl-8"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
            <span className="sr-only">Filter</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={handleTabChange}>
        <TabsList className="mb-4 w-full sm:w-auto">
          <TabsTrigger value="all" className="flex-1 sm:flex-none">
            All Announcements
          </TabsTrigger>
          <TabsTrigger value="cooperative" className="flex-1 sm:flex-none">
            Cooperative
          </TabsTrigger>
          <TabsTrigger value="system" className="flex-1 sm:flex-none">
            System
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          {loading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full mb-4" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500">{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => setPage(1)}>
                Try Again
              </Button>
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No announcements found.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {announcements.map((announcement) => (
                  <Card
                    key={announcement.id}
                    className="overflow-hidden hover:shadow-md transition-shadow shadow-md cursor-pointer group"
                    onClick={() => viewAnnouncementDetail(announcement.id)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-0">
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                          {announcement.title}
                        </CardTitle>
                        <Badge variant="outline" className="w-fit sm:ml-2">
                          {announcement.cooperative.name}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-1 text-xs">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(announcement.createdAt), "MMM d, yyyy")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm mb-4 line-clamp-3">{announcement.content}</p>
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            {announcement.author.avatar && (
                              <AvatarImage src={announcement.author.avatar} alt={announcement.author.name} />
                            )}
                            <AvatarFallback>
                              {announcement.author.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-xs sm:text-sm">
                            Posted by <span className="font-medium">{announcement.author.name}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full sm:w-auto opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination Controls */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
                <div className="text-sm text-muted-foreground order-2 sm:order-1">
                  Showing page {page} of {totalPages}
                </div>
                <div className="flex gap-2 order-1 sm:order-2">
                  <Button variant="outline" size="sm" onClick={goToPrevPage} disabled={page === 1}>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={goToNextPage} disabled={page === totalPages}>
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </TabsContent>
        <TabsContent value="cooperative">
          {/* The same loading/error/content structure as the "all" tab */}
          {loading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full mb-4" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Cooperative announcements will be displayed here.</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="system">
          {/* The same loading/error/content structure as the "all" tab */}
          {loading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-5 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-24 w-full mb-4" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">System announcements will be displayed here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

