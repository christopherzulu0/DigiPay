import type { Metadata } from "next"
import { NotificationsList } from "@/components/notifications-list"
import { NotificationSettings } from "@/components/notification-settings"

export const metadata: Metadata = {
  title: "Notifications | Cooperative Loan Group Dashboard",
  description: "View and manage notifications for your cooperative loan group",
}

export default function NotificationsPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Notifications</h1>
      <NotificationsList />
      <NotificationSettings />
    </div>
  )
}

