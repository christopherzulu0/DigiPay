'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Bell, DollarSign, ArrowUpRight } from 'lucide-react'
import DistributedLoans from '../OverView/OverviewComponents/DistributedLoans'
import Loans from '../OverView/OverviewComponents/Loans'
import Goals from '../OverView/OverviewComponents/Goals'
import Issues from '../OverView/OverviewComponents/Issues'
import ContributionSummary from '../components/ContributionSummary'
import BottomNavigation from '../components/BottomNavigation'

const mockNotifications = [
  { id: 1, message: "Your personal loan payment is due in 3 days", type: "reminder" },
  { id: 2, message: "New loan offer available: Home Equity Line of Credit", type: "offer" },
  { id: 3, message: "Your credit score has improved by 15 points", type: "update" },
]

export default function EnhancedOverview() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900">
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <ContributionSummary />
          <DistributedLoans />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Loans />
            <div className="space-y-6">
              <Goals />
              <Issues />
            </div>
          </div>
        </div>
      </main>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="fixed bottom-20 right-4 h-12 w-12 rounded-full p-0 sm:bottom-4">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Show notifications</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium leading-none">Notifications</h4>
              <p className="text-sm text-muted-foreground">
                You have {mockNotifications.length} unread messages.
              </p>
            </div>
            <div className="grid gap-2">
              {mockNotifications.map((notification) => (
                <div key={notification.id} className="flex items-start gap-4 rounded-lg border p-3">
                  {notification.type === 'reminder' && <Bell className="mt-1 h-4 w-4" />}
                  {notification.type === 'offer' && <DollarSign className="mt-1 h-4 w-4" />}
                  {notification.type === 'update' && <ArrowUpRight className="mt-1 h-4 w-4" />}
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">{notification.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <BottomNavigation />
    </div>
  )
}
