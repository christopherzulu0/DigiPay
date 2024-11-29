'use client'

import React, { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Briefcase, CreditCard, DollarSign, HelpCircle, Home, Moon, Plus, Settings, Sun, User, Users, Bell, LogOut, ChevronRight, ChevronLeft, Search, Calendar, MessageCircle, Star, Globe } from 'lucide-react'
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const mockUserData = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  nrcPassportNumber: "123456789",
  residentialAddress: "123 Main St, Anytown, USA",
  gender: "Male",
  dob: "1990-01-01",
  primaryContact: "+1 (555) 123-4567",
  email: "john.doe@example.com",
  joinedDate: "2023-01-01",
  status: "Active",
  role: "Member",
  avatar: "/placeholder.svg?height=40&width=40",
  accountBalance: 5000,
  membershipTier: "Gold",
}

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [darkMode, setDarkMode] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [notifications, setNotifications] = useState(3)
  const [creditScore, setCreditScore] = useState(720)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [language, setLanguage] = useState("en")

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const sidebarItems = [
    { name: "Overview", icon: Home, tab: "overview" },
    { name: "My Loans", icon: CreditCard, tab: "loans" },
    { name: "Payments", icon: DollarSign, tab: "payments" },
    { name: "Apply for Loan", icon: Plus, tab: "apply" },
    { name: "Profile", icon: Plus, tab: "profile" },
    { name: "Dependents", icon: Users, tab: "dependents" },
    { name: "Linked Accounts", icon: Briefcase, tab: "accounts" },
    { name: "Credit Rating", icon: User, tab: "credit" },
  ]

  const quickActions = [
    { name: "Make a Payment", icon: DollarSign, action: () => console.log("Make a Payment") },
    { name: "Check Loan Status", icon: CreditCard, action: () => console.log("Check Loan Status") },
  ]

  return (
    <aside className={`bg-white dark:bg-gray-800 p-4 shadow-md flex flex-col transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-4'} mb-6`}>
        <Popover>
          <PopoverTrigger asChild>
            <Avatar className="cursor-pointer">
              <AvatarImage src={mockUserData.avatar} alt={`${mockUserData.firstName} ${mockUserData.lastName}`} />
              <AvatarFallback>{mockUserData.firstName[0]}{mockUserData.lastName[0]}</AvatarFallback>
            </Avatar>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">{mockUserData.firstName} {mockUserData.lastName}</h4>
                <p className="text-sm text-muted-foreground">{mockUserData.email}</p>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Account Balance:</span>
                  <span className="text-sm">${mockUserData.accountBalance}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Membership Tier:</span>
                  <span className="text-sm">{mockUserData.membershipTier}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Status:</span>
                  <span className="text-sm">{mockUserData.status}</span>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        {!isCollapsed && (
          <div>
            <h2 className="font-semibold dark:text-white">{mockUserData.firstName} {mockUserData.lastName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{mockUserData.email}</p>
          </div>
        )}
      </div>
      
      {!isCollapsed && (
        <div className="mb-4">
          <Input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      )}

      <ScrollArea className="flex-grow">
        <nav className="space-y-1">
          {sidebarItems.map((item) => (
            <TooltipProvider key={item.tab}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={activeTab === item.tab ? "secondary" : "ghost"}
                    className={`w-full justify-start ${isCollapsed ? 'px-2' : ''}`}
                    onClick={() => setActiveTab(item.tab)}
                  >
                    <item.icon className={`h-4 w-4 ${isCollapsed ? '' : 'mr-2'}`} />
                    {!isCollapsed && item.name}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{item.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </nav>

        {!isCollapsed && (
          <>
            <Separator className="my-4" />
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Credit Score</Label>
                <Progress value={creditScore / 10} className="mt-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{creditScore} / 1000</p>
              </div>
              <div>
                <Label className="text-sm font-medium">Quick Actions</Label>
                {quickActions.map((action, index) => (
                  <Button key={index} variant="outline" className="w-full justify-start mt-2" onClick={action.action}>
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.name}
                  </Button>
                ))}
              </div>
              <div>
                <Label className="text-sm font-medium">Important Dates</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start mt-2">
                      <Calendar className="mr-2 h-4 w-4" />
                      {selectedDate ? selectedDate.toDateString() : "Select a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </>
        )}
      </ScrollArea>

      <div className="mt-auto pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className={`flex items-center ${isCollapsed ? 'flex-col space-y-2' : 'justify-between'}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab("notifications")}>
                  <Bell className="h-4 w-4" />
                  {!isCollapsed && (
                    <>
                      <span className="ml-2">Notifications</span>
                      {notifications > 0 && (
                        <Badge variant="destructive" className="ml-auto">
                          {notifications}
                        </Badge>
                      )}
                    </>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Notifications ({notifications})</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {/* <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MessageCircle className="h-4 w-4" />
                  {!isCollapsed && <span className="ml-2">Live Chat</span>}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Live Chat Support</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider> */}
        </div>
        <div className={`mt-4 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && (
            <>
              <Label htmlFor="dark-mode" className="flex items-center cursor-pointer">
                <Sun className="h-4 w-4 mr-2" />
                <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
                <Moon className="h-4 w-4 ml-2" />
              </Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                </SelectContent>
              </Select>
            </>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => setIsCollapsed(!isCollapsed)}>
                  {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full mt-4 text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900">
                <LogOut className="h-4 w-4" />
                {!isCollapsed && <span className="ml-2">Logout</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Logout</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </aside>
  )
}