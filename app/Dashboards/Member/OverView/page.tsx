'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TabsContent } from '@/components/ui/tabs'
import { BadgeCheck, CreditCard, DollarSign, Users, Wallet, AlertTriangle, FileText, Percent, ChevronDown, ChevronUp, Bell, Target, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Sector, XAxis, YAxis, BarChart, Bar } from 'recharts'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import DistributedLoans from '../OverView/OverviewComponents/DistributedLoans'
import Loans from '../OverView/OverviewComponents/Loans'
import Goals from '../OverView/OverviewComponents/Goals'
import Issues from '../OverView/OverviewComponents/Issues'
import ContributionSummary from '../components/ContributionSummary'
import BottomNavigation from '../components/BottomNavigation'

// Mock data (same as before, without financial health)
const mockUser = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  status: 'Active',
  role: 'Borrower',
}








const mockNotifications = [
  { id: 1, message: "Your personal loan payment is due in 3 days", type: "reminder" },
  { id: 2, message: "New loan offer available: Home Equity Line of Credit", type: "offer" },
  { id: 3, message: "Your credit score has improved by 15 points", type: "update" },
]



export default function EnhancedOverview() {
  






  return (
     <>
     <div className='flex h-screen'>
      {/*<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />*/}
      <main className="flex-1 p-8 overflow-auto bg-gray-100 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">

       
      <ContributionSummary />
     <DistributedLoans/>
      <Loans/>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Goals/>

       <Issues/>
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="fixed bottom-4 right-4 h-14 w-14 rounded-full p-0">
            <Bell className="h-6 w-6" />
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
                  {notification.type === 'reminder' && <Bell className="mt-1 h-5 w-5" />}
                  {notification.type === 'offer' && <DollarSign className="mt-1 h-5 w-5" />}
                  {notification.type === 'update' && <ArrowUpRight className="mt-1 h-5 w-5" />}
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">{notification.message}</p>
                    <p className="text-sm text-muted-foreground">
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
      <BottomNavigation/>
        </main>
        </div>
      </>
  )
}