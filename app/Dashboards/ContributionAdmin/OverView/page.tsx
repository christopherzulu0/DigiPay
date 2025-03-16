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
    <>
    <ContributionSummary  />
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <main className="flex-1 px-3 sm:px-4 lg:px-6 py-4 sm:py-6 mb-12">
        <div className="max-w-[1400px] mx-auto space-y-4 sm:space-y-6">
          <DistributedLoans />
          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="w-full min-w-0">
              <Loans />
            </div>
            <div className="w-full min-w-0 space-y-4 sm:space-y-6">
              <Goals />
              <Issues />
            </div>
          </div> */}
        </div>
      </main>
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            className="fixed bottom-16 sm:bottom-20 right-3 sm:right-4 h-10 w-10 sm:h-12 sm:w-12 rounded-full p-0 z-50"
          >
            <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="sr-only">Show notifications</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] sm:w-80" align="end" sideOffset={16}>
          <div className="grid gap-3 sm:gap-4">
            <div className="space-y-1 sm:space-y-2">
              <h4 className="text-sm sm:text-base font-medium leading-none">Notifications</h4>
              <p className="text-xs sm:text-sm text-muted-foreground">
                You have {mockNotifications.length} unread messages.
              </p>
            </div>
            <div className="grid gap-2">
              {mockNotifications.map((notification) => (
                <div key={notification.id} className="flex items-start gap-3 sm:gap-4 rounded-lg border p-2 sm:p-3">
                  {notification.type === 'reminder' && <Bell className="mt-0.5 sm:mt-1 h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />}
                  {notification.type === 'offer' && <DollarSign className="mt-0.5 sm:mt-1 h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />}
                  {notification.type === 'update' && <ArrowUpRight className="mt-0.5 sm:mt-1 h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />}
                  <div className="grid gap-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium leading-none truncate">{notification.message}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
    </>
  )
}
