"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Calendar, Share } from "lucide-react"
import { format } from "date-fns"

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

export default function AnnouncementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrap params using React.use()
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const router = useRouter()
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAnnouncementDetail = async () => {
      try {
        setLoading(true)
        console.log(`Fetching announcement: /api/cooperative/announcements/${id}`)
        const response = await fetch(`/api/cooperative/announcements/${id}`)
        
        if (!response.ok) {
          const errorText = await response.text()
          console.error(`Error response: ${response.status}`, errorText)
          throw new Error(`Error fetching announcement: ${response.status} - ${errorText}`)
        }
        
        const data = await response.json()
        console.log('Announcement data:', data)
        
        // Transform the data to match our Announcement interface
        const formattedAnnouncement = {
          id: data.id,
          title: data.title,
          content: data.content,
          createdAt: data.createdAt,
          author: {
            name: data.author ? `${data.author.firstName} ${data.author.lastName}` : 'Unknown',
            avatar: data.author?.avatar || undefined
          },
          cooperative: {
            name: data.cooperative?.name || 'General'
          }
        }
        
        setAnnouncement(formattedAnnouncement)
        setError(null)
      } catch (error) {
        console.error("Failed to fetch announcement:", error)
        setError(error instanceof Error ? error.message : "Failed to load announcement. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchAnnouncementDetail()
  }, [id])

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: announcement?.title || 'Announcement',
        text: announcement?.content?.substring(0, 100) + '...',
        url: window.location.href,
      })
      .catch((error) => console.log('Error sharing', error));
    } else {
      // Fallback for browsers that don't support the Web Share API
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert('Link copied to clipboard!'))
        .catch((err) => console.error('Could not copy text: ', err));
    }
  }

  return (
    <div className="container mx-auto py-6">
      <Button 
        variant="ghost" 
        className="mb-6 pl-0 flex items-center gap-1" 
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Announcements
      </Button>

      {loading ? (
        <Card className="overflow-hidden">
          <CardHeader className="pb-2">
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4 mb-6" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-2/3 mb-6" />
            <div className="flex items-center gap-2 mt-8">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-4 w-40" />
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <div className="text-center py-8">
          <p className="text-red-500">{error}</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => router.back()}
          >
            Go Back
          </Button>
        </div>
      ) : announcement ? (
        <Card className="overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <CardTitle className="text-2xl md:text-3xl">{announcement.title}</CardTitle>
                <CardDescription className="flex items-center gap-1 mt-2">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(announcement.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  {announcement.cooperative.name}
                </Badge>
                <Button variant="outline" size="icon" onClick={handleShare}>
                  <Share className="h-4 w-4" />
                  <span className="sr-only">Share</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm md:prose-base max-w-none">
              {announcement.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            
            <div className="flex items-center gap-3 mt-8 pt-6 border-t">
              <Avatar className="h-10 w-10">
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
              <div>
                <div className="font-medium">{announcement.author.name}</div>
                <div className="text-sm text-muted-foreground">Author</div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Announcement not found.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => router.back()}
          >
            Go Back
          </Button>
        </div>
      )}
    </div>
  )
} 