"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser, useClerk } from "@clerk/nextjs"
import {
  CreditCard,
  DollarSign,
  Home,
  Plus,
  User,
  Users,
  LogOut,
  Loader2,
  HandCoins,
  FileText,
  LinkIcon,
  Star,
  Moon,
  Sun,
  Settings,
  Search,
  Bell,
  ChevronRight,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user } = useUser()
  const { signOut } = useClerk()
  const pathname = usePathname()

  // State hooks
  const [userDetails, setUserDetails] = useState<any>(null)
  const [darkMode, setDarkMode] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isInCooperative, setIsInCooperative] = useState<boolean | null>(null)
  const [hasPendingMembership, setHasPendingMembership] = useState<boolean>(false)

  // Effect hooks
  useEffect(() => {
    const checkCooperativeMembership = async () => {
      if (user?.id) {
        setIsLoading(true)
        try {
          const response = await fetch("/api/member-contribution-info")
          const data = await response.json()
          setIsInCooperative(!!data.cooperativeName)

          const pendingResponse = await fetch("/api/member/pending-membership")
          const pendingData = await pendingResponse.json()
          setHasPendingMembership(pendingData.hasPendingMembership || false)
        } catch (error) {
          console.error("Error checking cooperative membership:", error)
          setIsInCooperative(false)
          setHasPendingMembership(false)
        } finally {
          setIsLoading(false)
        }
      }
    }
    checkCooperativeMembership()
  }, [user])

  useEffect(() => {
    const fetchUserDetails = async () => {
      if (user?.id) {
        try {
          const response = await fetch(`/api/users?userId=${encodeURIComponent(user.id)}`)
          const data = await response.json()
          setUserDetails(data)
        } catch (error) {
          console.error("Error fetching user details:", error)
        }
      }
    }
    fetchUserDetails()
  }, [user])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  const handleSignOut = async () => {
    try {
      setIsLoading(true)
      await signOut()
      window.location.href = "/sign-in"
    } catch (error) {
      console.error("Error signing out:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Navigation items
  const mainItems = [
    { name: "Overview", icon: Home, url: "/Dashboards/Member" },
    { name: "My Loans", icon: CreditCard, url: "/Dashboards/Member/Loans" },
    { name: "Payments", icon: DollarSign, url: "/Dashboards/Member/Payments" },
    { name: "Apply for Loan", icon: Plus, url: "/Dashboards/Member/Apply" },
    { name: "Switch to Admin", icon: User, url: "/Dashboards/Admin" },
    { name: "Announcements", icon: Bell, url: "/Dashboards/Member/news" },
  ]

  const additionalItems = [
    { name: "Profile", icon: User, url: "/Dashboards/Member/Profile" },
    { name: "Contributions", icon: HandCoins, url: "/Dashboards/Member/Contributions" },
    { name: "Documents", icon: FileText, url: "/Dashboards/Member/Kyc" },
    { name: "Dependents", icon: Users, url: "/Dashboards/Member/Dependents" },
    { name: "Linked Accounts", icon: LinkIcon, url: "/Dashboards/Member/Accounts" },
    { name: "Credit Rating", icon: Star, url: "/Dashboards/Member/Rating" },
  ]

  // Loading state
  if (isLoading || isInCooperative === null || !isInCooperative || hasPendingMembership) {
    return null
  }

  return (
    <div
      className={`h-screen flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 ${isCollapsed ? "w-20" : "w-64"}`}
    >
      {/* Header with user profile */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarImage src={user?.imageUrl} alt={user?.fullName || ""} />
                <AvatarFallback>
                  {user?.firstName?.charAt(0)}
                  {user?.lastName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <div className="flex items-center gap-3 p-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user?.imageUrl} alt={user?.fullName || ""} />
                  <AvatarFallback>
                    {user?.firstName?.charAt(0)}
                    {user?.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-0.5">
                  <h4 className="font-medium text-sm">{user?.fullName}</h4>
                  <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                </div>
              </div>
              <DropdownMenuSeparator />
              {userDetails && (
                <>
                  <div className="p-2 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Member ID:</span>
                      <span>{userDetails.memberId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={
                          userDetails.status === "APPROVED"
                            ? "success"
                            : userDetails.status === "PENDING"
                              ? "default"
                              : "destructive"
                        }
                      >
                        {userDetails.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Role:</span>
                      <span>{userDetails.role}</span>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={() => setActiveTab("profile")}>
                <User className="mr-2 h-4 w-4" />
                <span>View Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveTab("settings")}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} disabled={isLoading}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>{isLoading ? "Signing out..." : "Sign out"}</span>
                {isLoading && <Loader2 className="ml-auto h-4 w-4 animate-spin" />}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {!isCollapsed && (
            <div className="flex-1 overflow-hidden">
              <h2 className="font-medium text-sm truncate">{user?.fullName}</h2>
              <p className="text-xs text-muted-foreground truncate">{user?.primaryEmailAddress?.emailAddress}</p>
            </div>
          )}

          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsCollapsed(!isCollapsed)}>
            <ChevronRight className={`h-4 w-4 transition-transform ${isCollapsed ? "rotate-180" : ""}`} />
          </Button>
        </div>
{/* 
        {!isCollapsed && (
          <div className="mt-3 relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 h-9"
            />
          </div>
        )} */}
      </div>

      {/* Main navigation */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          <div className="space-y-1 py-2">
            {!isCollapsed && <p className="text-xs font-medium text-muted-foreground px-2 mb-2">MAIN NAVIGATION</p>}
            {mainItems.map((item) => (
              <Link key={item.url} href={item.url}>
                <Button
                  variant={pathname === item.url ? "secondary" : "ghost"}
                  size={isCollapsed ? "icon" : "default"}
                  className={`w-full justify-start ${pathname === item.url ? "font-medium" : ""}`}
                >
                  <item.icon className={`h-4 w-4 ${!isCollapsed && "mr-3"}`} />
                  {!isCollapsed && <span>{item.name}</span>}
                </Button>
              </Link>
            ))}
          </div>

          <Separator className="my-3" />

          <div className="space-y-1 py-2">
            {!isCollapsed && <p className="text-xs font-medium text-muted-foreground px-2 mb-2">ACCOUNT & SETTINGS</p>}
            {additionalItems.map((item) => (
              <Link key={item.url} href={item.url}>
                <Button
                  variant={pathname === item.url ? "secondary" : "ghost"}
                  size={isCollapsed ? "icon" : "default"}
                  className={`w-full justify-start ${pathname === item.url ? "font-medium" : ""}`}
                >
                  <item.icon className={`h-4 w-4 ${!isCollapsed && "mr-3"}`} />
                  {!isCollapsed && <span>{item.name}</span>}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* Footer with dark mode toggle */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          {!isCollapsed ? (
            <>
              <div className="flex items-center space-x-2">
                <Moon className="h-4 w-4 text-muted-foreground" />
                <Switch checked={darkMode} onCheckedChange={setDarkMode} />
                <Sun className="h-4 w-4 text-muted-foreground" />
              </div>
              <Button variant="ghost" size="sm" onClick={() => setActiveTab("settings")}>
                <Settings className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <div className="flex flex-col items-center w-full space-y-3">
              <Button variant="ghost" size="icon" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setActiveTab("settings")}>
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

