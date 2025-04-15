"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  BarChart2,
  Building2,
  Folder,
  Wallet,
  Receipt,
  CreditCard,
  Users2,
  Shield,
  MessagesSquare,
  Video,
  Settings,
  HelpCircle,
  Menu,
  ChevronLeft,
  CircleDollarSign,
  ShieldCheck,
  PiggyBank,
  User,
  Bell,
  UserCog,
  FileText,
  Landmark,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  UserCheck,
  PenLine,
  Users,
  DollarSign,
  History,
  FileQuestion,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { useUser } from "@clerk/nextjs"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

// Define the navigation item type
interface NavItem {
  name: string
  href?: string
  icon: React.ElementType
  submenu?: NavItem[]
}

const navigation: NavItem[] = [
    { name: "Overview", href: "/Dashboards/LoanApprover", icon: Home },
    { name: "My Loans", href: "/Dashboards/LoanApprover/Loans", icon: Landmark },
    { name: "Loan Apply", href: "/Dashboards/LoanApprover/Apply", icon: PenLine },
    { name: "Payments", href: "/Dashboards/LoanApprover/Payments", icon: CreditCard },
    { name: "Group Loan Management", icon: ClipboardList,
      submenu: [
        { name: "Loans Active ", href: "/Dashboards/LoanApprover/LoansList/active", icon: UserCheck },
        { name: "Loan Disbursements", href: "/Dashboards/LoanApprover/LoansList/Disbursements", icon: DollarSign },
        { name: "Loan History", href: "/Dashboards/LoanApprover/LoansList/history", icon: History },
        { name: "Loan Requests", href: "/Dashboards/LoanApprover/LoansList", icon: FileQuestion },
      ]
    },
    { name: "Switch to Admin", href: "/Dashboards/Admin", icon: UserCog },
    { name: "Announcement", href: "/Dashboards/LoanApprover/news", icon: Bell },
    { name: "Profile", href: "/Dashboards/LoanApprover/Profile", icon: User },
    { name: "Contributions", href: "/Dashboards/LoanApprover/Contributions", icon: PiggyBank },
    { name: "Kyc", href: "/Dashboards/LoanApprover/Kyc", icon: ShieldCheck },
    { name: "Account Details", href: "/Dashboards/LoanApprover/Accounts", icon: CircleDollarSign },
  ]

const bottomNavigation: NavItem[] = [
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help", href: "/help", icon: HelpCircle },
]

export default function Sidebar() {
    const { user } = useUser()
  const pathname = usePathname()
  const [userDetails, setUserDetails] = useState<any>(null)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isInCooperative, setIsInCooperative] = useState<boolean | null>(null)
  const [hasPendingMembership, setHasPendingMembership] = useState<boolean>(false)
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({})

  // Toggle submenu open/closed state
  const toggleSubmenu = (name: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [name]: !prev[name]
    }))
  }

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
          // Use the correct API endpoint with query parameter
          const response = await fetch(`/api/users?userId=${encodeURIComponent(user.id)}`)
          if (!response.ok) {
            console.error("Error fetching user details:", response.status, response.statusText)
            return
          }
          const data = await response.json()
          setUserDetails(data)
        } catch (error) {
          console.error("Error fetching user details:", error)
        }
      }
    }
    fetchUserDetails()
  }, [user])


  if (isLoading || isInCooperative === null || !isInCooperative || hasPendingMembership) {
    return null
  }

  const NavItem = ({ item, isBottom = false }: { item: NavItem, isBottom?: boolean }) => {
    // If item has submenu, render a collapsible
    if (item.submenu) {
      return (
        <Collapsible
          open={openSubmenus[item.name]}
          onOpenChange={() => toggleSubmenu(item.name)}
          className={cn(
            "w-full",
            isCollapsed && "flex flex-col items-center"
          )}
        >
          <CollapsibleTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
                isCollapsed && "justify-center px-2",
              )}
            >
              <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && (
                <>
                  <span className="flex-1">{item.name}</span>
                  {openSubmenus[item.name] ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </>
              )}
            </button>
          </CollapsibleTrigger>
          {isCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex h-4 w-4 items-center justify-center">
                  <ChevronDown className="h-3 w-3" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="flex flex-col items-start gap-1">
                {item.name}
                <div className="w-full border-t my-1" />
                {item.submenu.map((subItem) => (
                  <Link
                    key={subItem.name}
                    href={subItem.href || "#"}
                    className="text-sm py-1"
                  >
                    {subItem.name}
                  </Link>
                ))}
              </TooltipContent>
            </Tooltip>
          ) : (
            <CollapsibleContent className="mr-3 pt-1">
              {item.submenu.map((subItem) => (
                <Link
                  key={subItem.name}
                  href={subItem.href || "#"}
                  className={cn(
                    "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    pathname === subItem.href
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
                  )}
                >
                  <subItem.icon className="h-4 w-4 mr-3" />
                  <span>{subItem.name}</span>
                </Link>
              ))}
            </CollapsibleContent>
          )}
        </Collapsible>
      )
    }

    // Regular nav item without submenu
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Link
            href={item.href || "#"}
            className={cn(
              "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
              isCollapsed && "justify-center px-2",
            )}
          >
            <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
            {!isCollapsed && <span>{item.name}</span>}
          </Link>
        </TooltipTrigger>
        {isCollapsed && (
          <TooltipContent side="right" className="flex items-center gap-4">
            {item.name}
          </TooltipContent>
        )}
      </Tooltip>
    )
  }

  return (
    <TooltipProvider>
      <>
        <button
          className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-background rounded-md shadow-md"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div
          className={cn(
            "fixed inset-y-0 z-20 flex flex-col bg-background transition-all duration-300 ease-in-out lg:static",
            isCollapsed ? "w-[72px]" : "w-72",
            isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          )}
        >
          <div className="border-b border-border">
            <div className={cn("flex h-16 items-center gap-2 px-4", isCollapsed && "justify-center px-2")}>
              {!isCollapsed && (
                <Link href="/" className="flex items-center font-semibold">
                  <span className="text-lg">{user?.fullName}</span>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                className={cn("ml-auto h-8 w-8", isCollapsed && "ml-0")}
                onClick={() => setIsCollapsed(!isCollapsed)}
              >
                <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
                <span className="sr-only">{isCollapsed ? "Expand" : "Collapse"} Sidebar</span>
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <nav className="flex-1 space-y-1 px-2 py-4">
              {navigation.map((item) => (
                <NavItem key={item.name} item={item} />
              ))}
            </nav>
          </div>
          <div className="border-t border-border p-2">
            <nav className="space-y-1">
              {bottomNavigation.map((item) => (
                <NavItem key={item.name} item={item} isBottom />
              ))}
            </nav>
          </div>
        </div>
      </>
    </TooltipProvider>
  )
}

