'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function UserProfile() {
  // This would be fetched from your API in a real application
  const user = {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    memberId: "M12345",
    status: "APPROVED"
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>User Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src="/placeholder-avatar.jpg" alt={`${user.firstName} ${user.lastName}`} />
            <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-semibold">{user.firstName} {user.lastName}</h3>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="text-sm text-gray-500">Member ID: {user.memberId}</p>
            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
              user.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
              user.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
              'bg-red-100 text-red-800'
            }`}>
              {user.status}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

