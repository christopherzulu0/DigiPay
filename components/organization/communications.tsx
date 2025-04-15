"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { FileUploader } from "@/components/organization/file-uploader"
import { toast } from "sonner"
import {
  Clock,
  Search,
  Filter,
  Eye,
  Copy,
  Trash,
  Bell,
  AlertTriangle,
  Info,
  MessageSquare,
  CalendarIcon,
} from "lucide-react"
import { DateRangePicker } from "@/components/date-range-picker"

const announcementTypes = [
  { id: "system_update", name: "System Update" },
  { id: "feature_release", name: "New Feature Release" },
  { id: "maintenance", name: "Scheduled Maintenance" },
  { id: "policy_update", name: "Policy Update" },
  { id: "security_alert", name: "Security Alert" },
]

const recentAnnouncements = [
  {
    id: "1",
    title: "Scheduled Maintenance",
    content: "The system will be down for maintenance on July 15th from 2:00 AM to 4:00 AM UTC.",
    sentTo: "All Groups",
    sentDate: "Jul 10, 2023",
    sentBy: "System Admin",
    sentByAvatar: "/placeholder.svg?height=32&width=32",
    type: "maintenance",
    status: "sent",
    readRate: 87,
  },
  {
    id: "2",
    title: "New Feature: Contribution Analytics",
    content: "We've added a new feature that allows you to track contribution trends over time.",
    sentTo: "DigiPay Savings Group",
    sentDate: "Jun 28, 2023",
    sentBy: "Product Team",
    sentByAvatar: "/placeholder.svg?height=32&width=32",
    type: "feature_release",
    status: "sent",
    readRate: 92,
  },
  {
    id: "3",
    title: "Policy Update: Loan Applications",
    content: "We've updated our loan application process to make it faster and more efficient.",
    sentTo: "All Groups",
    sentDate: "Jun 15, 2023",
    sentBy: "Policy Team",
    sentByAvatar: "/placeholder.svg?height=32&width=32",
    type: "policy_update",
    status: "sent",
    readRate: 78,
  },
  {
    id: "4",
    title: "Security Alert: Password Reset",
    content: "As a security precaution, we recommend all users reset their passwords.",
    sentTo: "All Groups",
    sentDate: "May 20, 2023",
    sentBy: "Security Team",
    sentByAvatar: "/placeholder.svg?height=32&width=32",
    type: "security_alert",
    status: "sent",
    readRate: 95,
  },
  {
    id: "5",
    title: "July Newsletter",
    content: "Check out our July newsletter for updates on new features and success stories.",
    sentTo: "All Groups",
    sentDate: "Jul 1, 2023",
    sentBy: "Marketing Team",
    sentByAvatar: "/placeholder.svg?height=32&width=32",
    type: "newsletter",
    status: "scheduled",
    scheduledDate: "Jul 5, 2023",
    readRate: 0,
  },
]

const groups = [
  { id: "all", name: "All Groups" },
  { id: "1", name: "DigiPay Savings Group" },
  { id: "2", name: "Community Investment Circle" },
  { id: "3", name: "Family Support Network" },
  { id: "4", name: "Business Growth Fund" },
]

export function Communications() {
  const [selectedGroups, setSelectedGroups] = useState<string[]>([])
  const [announcementType, setAnnouncementType] = useState("")
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [isScheduled, setIsScheduled] = useState(false)
  const [scheduledDate, setScheduledDate] = useState("")
  const [scheduledTime, setScheduledTime] = useState("")
  const [activeTab, setActiveTab] = useState("compose")
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")

  const handleSendAnnouncement = () => {
    if (!title || !content || !announcementType || selectedGroups.length === 0) {
      toast.error("Please fill in all required fields")
      return
    }

    setIsSending(true)

    // Simulate API call
    setTimeout(() => {
      if (isScheduled) {
        toast.success(`Announcement scheduled for ${scheduledDate} at ${scheduledTime}`)
      } else {
        toast.success("Announcement sent successfully")
      }
      setIsSending(false)
      setTitle("")
      setContent("")
      setAnnouncementType("")
      setSelectedGroups([])
      setIsScheduled(false)
      setScheduledDate("")
      setScheduledTime("")
      setActiveTab("history")
    }, 1500)
  }

  const filteredAnnouncements = recentAnnouncements.filter(
    (announcement) =>
      (announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        announcement.content.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (typeFilter === "all" || announcement.type === typeFilter),
  )

  const getAnnouncementTypeIcon = (type: string) => {
    switch (type) {
      case "system_update":
        return <Info className="h-4 w-4 text-blue-500" />
      case "feature_release":
        return <Bell className="h-4 w-4 text-green-500" />
      case "maintenance":
        return <Clock className="h-4 w-4 text-orange-500" />
      case "policy_update":
        return <MessageSquare className="h-4 w-4 text-purple-500" />
      case "security_alert":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Info className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compose">Compose Announcement</TabsTrigger>
          <TabsTrigger value="history">Announcement History</TabsTrigger>
        </TabsList>

        <TabsContent value="compose" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Send Announcement</CardTitle>
              <CardDescription>
                Send communications to groups about system updates, feature releases, etc.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="announcement-type">Announcement Type</Label>
                <Select value={announcementType} onValueChange={setAnnouncementType}>
                  <SelectTrigger id="announcement-type">
                    <SelectValue placeholder="Select announcement type" />
                  </SelectTrigger>
                  <SelectContent>
                    {announcementTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        <div className="flex items-center gap-2">
                          {getAnnouncementTypeIcon(type.id)}
                          {type.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient-groups">Recipient Groups</Label>
                <Select>
                  <SelectTrigger id="recipient-groups">
                    <SelectValue placeholder="Select groups" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Announcement Title</Label>
                <Input
                  id="title"
                  placeholder="Enter announcement title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Announcement Content</Label>
                <Textarea
                  id="content"
                  placeholder="Enter announcement content"
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Attachments (Optional)</Label>
                <FileUploader accept=".pdf,.doc,.docx,.jpg,.png" maxSize={5} multiple />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="schedule"
                  checked={isScheduled}
                  onCheckedChange={(checked) => setIsScheduled(checked === true)}
                />
                <Label htmlFor="schedule">Schedule for later</Label>
              </div>

              {isScheduled && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="scheduled-date">Date</Label>
                    <Input
                      id="scheduled-date"
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduled-time">Time</Label>
                    <Input
                      id="scheduled-time"
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox id="important" />
                <Label htmlFor="important">Mark as important</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="require-acknowledgment" />
                <Label htmlFor="require-acknowledgment">Require acknowledgment</Label>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button variant="outline" className="mr-2">
                Preview
              </Button>
              <Button onClick={handleSendAnnouncement} disabled={isSending}>
                {isSending ? "Sending..." : isScheduled ? "Schedule Announcement" : "Send Announcement"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Announcement History</CardTitle>
              <CardDescription>View and manage previously sent announcements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search announcements..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {announcementTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <DateRangePicker className="hidden md:block" />
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Sent To</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Read Rate</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAnnouncements.map((announcement) => (
                      <TableRow key={announcement.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {getAnnouncementTypeIcon(announcement.type)}
                            {announcement.title}
                          </div>
                        </TableCell>
                        <TableCell>
                          {announcementTypes.find((t) => t.id === announcement.type)?.name || announcement.type}
                        </TableCell>
                        <TableCell>{announcement.sentTo}</TableCell>
                        <TableCell>
                          {announcement.status === "scheduled" ? (
                            <div className="flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3 text-muted-foreground" />
                              {announcement.scheduledDate}
                            </div>
                          ) : (
                            announcement.sentDate
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={announcement.status === "sent" ? "default" : "outline"}>
                            {announcement.status === "sent" ? "Sent" : "Scheduled"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {announcement.status === "sent" ? (
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                                <div className="h-full bg-primary" style={{ width: `${announcement.readRate}%` }} />
                              </div>
                              <span className="text-xs">{announcement.readRate}%</span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                              <Trash className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Communication Analytics</CardTitle>
              <CardDescription>Insights about your announcements and communications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Total Announcements</p>
                  <p className="text-2xl font-bold">{recentAnnouncements.length}</p>
                  <p className="text-xs text-muted-foreground">Last 30 days</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Average Read Rate</p>
                  <p className="text-2xl font-bold">
                    {Math.round(
                      recentAnnouncements.filter((a) => a.status === "sent").reduce((sum, a) => sum + a.readRate, 0) /
                        recentAnnouncements.filter((a) => a.status === "sent").length,
                    )}
                    %
                  </p>
                  <p className="text-xs text-muted-foreground">Across all announcements</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Most Effective Type</p>
                  <p className="text-2xl font-bold">Security Alerts</p>
                  <p className="text-xs text-muted-foreground">95% read rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

