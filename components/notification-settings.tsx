"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export function NotificationSettings() {
  const [emailNotifications, setEmailNotifications] = React.useState(true)
  const [pushNotifications, setPushNotifications] = React.useState(false)
  const [smsNotifications, setSmsNotifications] = React.useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Settings</CardTitle>
        <CardDescription>Manage how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="email-notifications" className="flex flex-col space-y-1">
            <span>Email Notifications</span>
            <span className="font-normal text-sm text-muted-foreground">Receive notifications via email</span>
          </Label>
          <Switch id="email-notifications" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
        </div>
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="push-notifications" className="flex flex-col space-y-1">
            <span>Push Notifications</span>
            <span className="font-normal text-sm text-muted-foreground">Receive notifications on your device</span>
          </Label>
          <Switch id="push-notifications" checked={pushNotifications} onCheckedChange={setPushNotifications} />
        </div>
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="sms-notifications" className="flex flex-col space-y-1">
            <span>SMS Notifications</span>
            <span className="font-normal text-sm text-muted-foreground">Receive notifications via text message</span>
          </Label>
          <Switch id="sms-notifications" checked={smsNotifications} onCheckedChange={setSmsNotifications} />
        </div>
      </CardContent>
    </Card>
  )
}

