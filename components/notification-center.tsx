"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, Check } from "lucide-react"

const initialNotifications = [
  { id: 1, message: "Your loan application has been approved", read: false },
  { id: 2, message: "Reminder: Monthly contribution due in 3 days", read: false },
  { id: 3, message: "New announcement from the group admin", read: true },
  { id: 4, message: "Your loan repayment is scheduled for tomorrow", read: true },
  { id: 5, message: "Group meeting scheduled for next week", read: false },
]

export function NotificationCenter() {
  const [notifications, setNotifications] = useState(initialNotifications)

  const markAsRead = (id: number) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Notifications</span>
          <Button size="sm" variant="outline">
            <Bell className="mr-2 h-4 w-4" />
            {unreadCount}
          </Button>
        </CardTitle>
        <CardDescription>Stay updated with important alerts</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          {notifications.map((notification) => (
            <div key={notification.id} className="flex items-center justify-between py-2">
              <p className={`text-sm ${notification.read ? "text-muted-foreground" : "font-medium"}`}>
                {notification.message}
              </p>
              {!notification.read && (
                <Button size="sm" variant="ghost" onClick={() => markAsRead(notification.id)}>
                  <Check className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

