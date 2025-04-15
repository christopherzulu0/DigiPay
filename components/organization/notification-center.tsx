"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, Info, AlertTriangle, MessageSquare, CheckCircle2, X, Settings } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const notifications = [
  {
    id: "1",
    title: "New Member Request",
    message: "John Doe has requested to join DigiPay Savings Group",
    time: "5 minutes ago",
    type: "request",
    read: false,
  },
  {
    id: "2",
    title: "Contribution Due",
    message: "Monthly contribution for Business Growth Fund is due tomorrow",
    time: "1 hour ago",
    type: "reminder",
    read: false,
  },
  {
    id: "3",
    title: "Loan Approved",
    message: "Loan request for $2,500 has been approved",
    time: "3 hours ago",
    type: "success",
    read: true,
  },
  {
    id: "4",
    title: "System Maintenance",
    message: "Scheduled maintenance on August 15th from 2-4 AM UTC",
    time: "Yesterday",
    type: "system",
    read: true,
  },
  {
    id: "5",
    title: "New Announcement",
    message: "Important update about contribution policy changes",
    time: "2 days ago",
    type: "announcement",
    read: true,
  },
]

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const [readNotifications, setReadNotifications] = useState<string[]>(
    notifications.filter((n) => n.read).map((n) => n.id),
  )

  const markAsRead = (id: string) => {
    if (!readNotifications.includes(id)) {
      setReadNotifications([...readNotifications, id])
    }
  }

  const markAllAsRead = () => {
    setReadNotifications(notifications.map((n) => n.id))
  }

  const unreadCount = notifications.filter((n) => !readNotifications.includes(n.id)).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "request":
        return <MessageSquare className="h-5 w-5 text-blue-500" />
      case "reminder":
        return <Bell className="h-5 w-5 text-yellow-500" />
      case "success":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "system":
        return <Info className="h-5 w-5 text-purple-500" />
      case "announcement":
        return <AlertTriangle className="h-5 w-5 text-orange-500" />
      default:
        return <Info className="h-5 w-5 text-gray-500" />
    }
  }

  const filteredNotifications = notifications.filter((notification) => {
    if (activeTab === "all") return true
    if (activeTab === "unread") return !readNotifications.includes(notification.id)
    return notification.type === activeTab
  })

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0" align="end">
        <Card className="border-0">
          <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={markAllAsRead}>
                <CheckCircle2 className="h-4 w-4" />
                <span className="sr-only">Mark all as read</span>
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Settings className="h-4 w-4" />
                <span className="sr-only">Notification settings</span>
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>
          </CardHeader>
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start px-4 pt-0 pb-3">
              <TabsTrigger value="all" className="text-xs">
                All
              </TabsTrigger>
              <TabsTrigger value="unread" className="text-xs">
                Unread
              </TabsTrigger>
              <TabsTrigger value="request" className="text-xs">
                Requests
              </TabsTrigger>
              <TabsTrigger value="reminder" className="text-xs">
                Reminders
              </TabsTrigger>
              <TabsTrigger value="system" className="text-xs">
                System
              </TabsTrigger>
            </TabsList>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px]">
                {filteredNotifications.length > 0 ? (
                  <div className="divide-y">
                    {filteredNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-muted/50 cursor-pointer ${!readNotifications.includes(notification.id) ? "bg-muted/20" : ""}`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 mt-0.5">{getNotificationIcon(notification.type)}</div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium">{notification.title}</p>
                              {!readNotifications.includes(notification.id) && (
                                <Badge variant="default" className="h-2 w-2 rounded-full p-0" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{notification.message}</p>
                            <p className="text-xs text-muted-foreground">{notification.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                    <Bell className="h-12 w-12 text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications found</p>
                  </div>
                )}
              </ScrollArea>
              <div className="p-4 text-center border-t">
                <Button variant="link" size="sm" className="text-xs">
                  View all notifications
                </Button>
              </div>
            </CardContent>
          </Tabs>
        </Card>
      </PopoverContent>
    </Popover>
  )
}

