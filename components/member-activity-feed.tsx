"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { motion } from "framer-motion"

const activities = [
  { id: 1, user: "John Doe", action: "made a contribution", amount: "$500", time: "2 minutes ago" },
  { id: 2, user: "Jane Smith", action: "took a loan", amount: "$2000", time: "1 hour ago" },
  { id: 3, user: "Bob Johnson", action: "repaid a loan", amount: "$1000", time: "3 hours ago" },
  { id: 4, user: "Alice Brown", action: "joined the group", time: "1 day ago" },
  { id: 5, user: "Charlie Davis", action: "updated their profile", time: "2 days ago" },
]

export function MemberActivityFeed() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Member Activity</CardTitle>
        <CardDescription>Recent actions by group members</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-center space-x-4 mb-4"
            >
              <Avatar>
                <AvatarImage src={`https://api.dicebear.com/6.x/initials/svg?seed=${activity.user}`} />
                <AvatarFallback>
                  {activity.user
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{activity.user}</p>
                <p className="text-sm text-muted-foreground">
                  {activity.action} {activity.amount && `(${activity.amount})`}
                </p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

