'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ActivityIcon, CreditCardIcon, FileTextIcon, SettingsIcon, UsersIcon, SearchIcon, ChevronLeftIcon, ChevronRightIcon, UserIcon, LogOutIcon, SunIcon, MoonIcon, LaptopIcon, BellIcon, MessageSquareIcon, HelpCircleIcon, GlobeIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

type NavItem = {
  title: string
  href: string
  icon: React.ElementType
  badge?: string
  submenu?: NavItem[]
}

const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: ActivityIcon, badge: "New" },
  { 
    title: "Loans", 
    href: "/loans", 
    icon: CreditCardIcon,
    submenu: [
      { title: "Active Loans", href: "/loans/active", icon: CreditCardIcon, badge: "5" },
      { title: "Loan Requests", href: "/loans/requests", icon: CreditCardIcon, badge: "3" },
      { title: "Loan History", href: "/loans/history", icon: CreditCardIcon },
    ]
  },
  { 
    title: "Users", 
    href: "/users", 
    icon: UsersIcon,
    submenu: [
      { title: "All Users", href: "/users/all", icon: UsersIcon },
      { title: "User Roles", href: "/users/roles", icon: UsersIcon },
      { title: "User Activity", href: "/users/activity", icon: UsersIcon },
    ]
  },
  { title: "Analytics", href: "/analytics", icon: ActivityIcon },
  { 
    title: "Settings", 
    href: "/settings", 
    icon: SettingsIcon,
    submenu: [
      { title: "General", href: "/settings/general", icon: SettingsIcon },
      { title: "Security", href: "/settings/security", icon: SettingsIcon },
      { title: "Notifications", href: "/settings/notifications", icon: SettingsIcon },
    ]
  },
  { title: "Reports", href: "/reports", icon: FileTextIcon },
  { title: "Messages", href: "/messages", icon: MessageSquareIcon, badge: "9+" },
  { title: "Help & Support", href: "/support", icon: HelpCircleIcon },
]

export default function Sidebar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [openSubmenus, setOpenSubmenus] = useState<string[]>([])
  const [notifications, setNotifications] = useState(true)
  const pathname = usePathname()


  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)

  const toggleSubmenu = (title: string) => {
    setOpenSubmenus(prev => 
      prev.includes(title) 
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  const filteredNavItems = navItems.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.submenu?.some(subitem => 
      subitem.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
  )

  const highlightMatch = (text: string) => {
    if (!searchQuery) return text
    const parts = text.split(new RegExp(`(${searchQuery})`, 'gi'))
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === searchQuery.toLowerCase() 
            ? <span key={i} className="bg-yellow-200 dark:bg-yellow-800">{part}</span>
            : part
        )}
      </span>
    )
  }

  const renderNavItem = (item: NavItem, depth = 0) => {
    const isActive = pathname === item.href
    const hasSubmenu = item.submenu && item.submenu.length > 0
    const isSubmenuOpen = openSubmenus.includes(item.title)

    return (
      <li key={item.href}>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              {hasSubmenu ? (
                <Collapsible open={isSubmenuOpen} onOpenChange={() => toggleSubmenu(item.title)}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-between text-left",
                        isActive && "bg-accent text-accent-foreground",
                        depth > 0 && "ml-4"
                      )}
                    >
                      <div className="flex items-center">
                        <item.icon className="mr-2 h-4 w-4" />
                        {isSidebarOpen && highlightMatch(item.title)}
                      </div>
                      {isSidebarOpen && (
                        <ChevronRightIcon className={cn("h-4 w-4 transition-transform", isSubmenuOpen && "rotate-90")} />
                      )}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    {item.submenu && (
                      <ul className="mt-2 space-y-1">
                        {item.submenu.map(subitem => renderNavItem(subitem, depth + 1))}
                      </ul>
                    )}
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <Link 
                  href={item.href} 
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg hover:bg-accent hover:text-accent-foreground",
                    isActive && "bg-accent text-accent-foreground",
                    depth > 0 && "ml-4"
                  )}
                >
                  <div className="flex items-center">
                    <item.icon className="mr-2 h-4 w-4" />
                    {isSidebarOpen && highlightMatch(item.title)}
                  </div>
                  {item.badge && isSidebarOpen && (
                    <Badge variant="secondary" className="ml-auto">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              )}
            </TooltipTrigger>
            {!isSidebarOpen && <TooltipContent side="right">{item.title}</TooltipContent>}
          </Tooltip>
        </TooltipProvider>
      </li>
    )
  }

  return (
    <AnimatePresence>
      <motion.aside
        initial={{ width: isSidebarOpen ? 256 : 64 }}
        animate={{ width: isSidebarOpen ? 256 : 64 }}
        transition={{ duration: 0.3 }}
        className="border-r bg-background text-foreground h-screen relative"
      >
        <ScrollArea className="h-[calc(100vh-4rem)]">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              {isSidebarOpen && <h2 className="text-2xl font-bold">Super Admin</h2>}
              <Button variant="ghost" size="icon" onClick={toggleSidebar}>
                {isSidebarOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
              </Button>
            </div>
            {isSidebarOpen && (
              <div className="mb-4">
                <Input
                  type="search"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
            )}
            <nav>
              <ul className="space-y-2">
                {filteredNavItems.map(item => renderNavItem(item))}
              </ul>
            </nav>
          </div>
        </ScrollArea>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-background">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start">
                <Avatar className="w-8 h-8 mr-2">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                {isSidebarOpen && (
                  <div className="flex flex-col items-start">
                    <span className="font-medium">John Doe</span>
                    <span className="text-xs text-muted-foreground">john@example.com</span>
                  </div>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <SettingsIcon className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <GlobeIcon className="mr-2 h-4 w-4" />
                <span>Language</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Appearance</DropdownMenuLabel>
              <DropdownMenuRadioGroup>
                <DropdownMenuRadioItem value="light">
                  <SunIcon className="mr-2 h-4 w-4" />
                  <span>Light</span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark">
                  <MoonIcon className="mr-2 h-4 w-4" />
                  <span>Dark</span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system">
                  <LaptopIcon className="mr-2 h-4 w-4" />
                  <span>System</span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="purple">
                  <span className="mr-2 h-4 w-4 rounded-full bg-purple-500" />
                  <span>Purple</span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="green">
                  <span className="mr-2 h-4 w-4 rounded-full bg-green-500" />
                  <span>Green</span>
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="blue">
                  <span className="mr-2 h-4 w-4 rounded-full bg-blue-500" />
                  <span>Blue</span>
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center">
                    <BellIcon className="mr-2 h-4 w-4" />
                    <span>Notifications</span>
                  </div>
                  <Switch
                    checked={notifications}
                    onCheckedChange={setNotifications}
                  />
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <LogOutIcon className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.aside>
    </AnimatePresence>
  )
}

