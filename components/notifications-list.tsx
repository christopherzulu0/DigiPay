"use client"

import * as React from "react"
import { Bell, Check, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Notification = {
  id: string
  title: string
  description: string
  date: string
  read: boolean
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    title: "New Loan Application",
    description: "John Doe has submitted a new loan application.",
    date: "2023-05-20T10:00:00Z",
    read: false,
  },
  {
    id: "2",
    title: "Contribution Reminder",
    description: "Your monthly contribution is due in 3 days.",
    date: "2023-05-19T14:30:00Z",
    read: true,
  },
  {
    id: "3",
    title: "Loan Approval",
    description: "Your loan application has been approved.",
    date: "2023-05-18T09:15:00Z",
    read: false,
  },
]

export function NotificationsList() {
  const [notifications, setNotifications] = React.useState(initialNotifications)

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((notification) => notification.id !== id))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Stay updated with your cooperative group activities</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {notifications.map((notification) => (
            <li
              key={notification.id}
              className={`flex items-start justify-between p-4 rounded-lg ${notification.read ? "bg-gray-100" : "bg-blue-50"}`}
            >
              <div className="flex items-start space-x-4">
                <Bell className={`mt-1 ${notification.read ? "text-gray-400" : "text-blue-500"}`} />
                <div>
                  <h3 className="font-semibold">{notification.title}</h3>
                  <p className="text-sm text-gray-600">{notification.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(notification.date).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                {!notification.read && (
                  <Button size="sm" variant="outline" onClick={() => markAsRead(notification.id)}>
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => deleteNotification(notification.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

