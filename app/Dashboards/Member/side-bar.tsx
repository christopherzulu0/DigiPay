"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Home,
  CreditCard,
  Settings,
  HelpCircle,
  Menu,
  ChevronLeft,
  CircleDollarSign,
  ShieldCheck,
  PiggyBank,
  User,
  Bell,
  FileText,
  Landmark,
  ClipboardList,
  UserCheck,
  DollarSign,
  FileQuestion,
  History,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { useUser } from "@clerk/nextjs"
import { motion, AnimatePresence } from "framer-motion"

interface NavItem {
  name: string
  href?: string
  icon: any
  submenu?: {
    name: string
    href: string
    icon: any
  }[]
}

interface NavItemProps {
  item: NavItem
  isBottom?: boolean
  onNavItemClick?: () => void
}

// Base navigation items that don't require special permissions
const baseNavigation = [
  { name: "Overview", href: "/Dashboards/Member", icon: Home },
  { name: "My Loans", href: "/Dashboards/Member/Loans", icon: Landmark },
  { name: "Payments", href: "/Dashboards/Member/Payments", icon: CreditCard },
  { name: "Loan Apply", href: "/Dashboards/Member/Apply", icon: FileText },
  // { name: "Switch to Admin", href: "/Dashboards/Admin", icon: UserCog },
  { name: "Announcement", href: "/Dashboards/Member/news", icon: Bell },
  { name: "Profile", href: "/Dashboards/Member/Profile", icon: User },
  { name: "Contributions", href: "/Dashboards/Member/Contributions", icon: PiggyBank },
  { name: "Kyc", href: "/Dashboards/Member/Kyc", icon: ShieldCheck },
  { name: "Account Details", href: "/Dashboards/Member/Accounts", icon: CircleDollarSign },
]

// Permission-based navigation items
const groupContributionsItem = {
  name: "Group Contributions",
  icon: ClipboardList,
  submenu: [
    { name: "View Contributions ", href: "/Dashboards/Member/GroupContribution", icon: UserCheck },
    { name: "Contribution History", href: "/Dashboards/Member/GroupContribution/history", icon: DollarSign },
  ],
}

const groupKycItem = {
  name: "Group Kyc Management",
  icon: ClipboardList,
  submenu: [
    { name: "Kyc Submissions ", href: "/Dashboards/Member/KycGroup", icon: UserCheck },
    { name: "Reject Kyc", href: "/Dashboards/Member/KycGroup/rejected", icon: DollarSign },
  ],
}

const groupLoanItem = {
  name: "Group Loan Management",
  icon: ClipboardList,
  submenu: [
    { name: "Loans Active ", href: "/Dashboards/Member/LoansList/active", icon: UserCheck },
    { name: "Loan Disbursements", href: "/Dashboards/Member/LoansList/Disbursements", icon: DollarSign },
    { name: "Loan History", href: "/Dashboards/Member/LoansList/history", icon: History },
    { name: "Loan Requests", href: "/Dashboards/Member/LoansList", icon: FileQuestion },
  ],
}

const bottomNavigation = [
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help", href: "/help", icon: HelpCircle },
]

export default function Sidebar() {
  const { user } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const sidebarRef = useRef<HTMLDivElement>(null)
  const [userDetails, setUserDetails] = useState<any>(null)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isInCooperative, setIsInCooperative] = useState<boolean | null>(null)
  const [hasPendingMembership, setHasPendingMembership] = useState<boolean>(false)
  const [expandedSubmenus, setExpandedSubmenus] = useState<Record<string, boolean>>({})

  // Permission states
  const [hasContributionsPermission, setHasContributionsPermission] = useState(false)
  const [hasKycPermission, setHasKycPermission] = useState(false)
  const [hasLoansPermission, setHasLoansPermission] = useState(false)

  // Close mobile sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setIsMobileOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMobileOpen])

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false)
  }, [pathname])

  // Close mobile sidebar on window resize (if screen becomes larger)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false)
      }
    }

    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [])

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
          const response = await fetch(`/api/users/${user.id}`)
          const data = await response.json()
          setUserDetails(data)
        } catch (error) {
          console.error("Error fetching user details:", error)
        }
      }
    }
    fetchUserDetails()
  }, [user])

  // Check permissions for menu items
  useEffect(() => {
    const checkPermissions = async () => {
      if (!user?.id) return

      try {
        // Check contributions.view permission
        const contributionsResponse = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "contributions.view"
          })
        })
        if (contributionsResponse.ok) {
          const contributionsData = await contributionsResponse.json()
          setHasContributionsPermission(contributionsData.hasPermission)
        }

        // Check kyc.submission permission
        const kycResponse = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "kyc.submission"
          })
        })
        if (kycResponse.ok) {
          const kycData = await kycResponse.json()
          setHasKycPermission(kycData.hasPermission)
        }

        // Check loans.view permission
        const loansResponse = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "loans.view"
          })
        })
        if (loansResponse.ok) {
          const loansData = await loansResponse.json()
          setHasLoansPermission(loansData.hasPermission)
        }
      } catch (error) {
        console.error("Error checking permissions:", error)
      }
    }

    checkPermissions()
  }, [user])

  if (isLoading || isInCooperative === null || !isInCooperative || hasPendingMembership) {
    return null
  }

  const toggleSubmenu = (name: string) => {
    setExpandedSubmenus((prev) => ({
      ...prev,
      [name]: !prev[name],
    }))
  }

  const handleNavItemClick = () => {
    if (window.innerWidth < 1024) {
      setIsMobileOpen(false)
    }
  }

  // Create dynamic navigation array based on permissions
  const navigation = [...baseNavigation]

  // Add permission-based items only if user has the required permissions
  if (hasContributionsPermission) {
    navigation.splice(4, 0, groupContributionsItem)
  }

  if (hasKycPermission) {
    navigation.splice(hasContributionsPermission ? 5 : 4, 0, groupKycItem)
  }

  if (hasLoansPermission) {
    navigation.splice(
      (hasContributionsPermission ? 1 : 0) + (hasKycPermission ? 1 : 0) + 4, 
      0, 
      groupLoanItem
    )
  }

  const NavItem = ({ item, isBottom = false, onNavItemClick }: NavItemProps) => {
    const hasSubmenu = item.submenu && item.submenu.length > 0
    const isExpanded = expandedSubmenus[item.name] || false

    if (hasSubmenu && item.submenu) {
      return (
        <div className="flex flex-col">
          <button
            onClick={() => toggleSubmenu(item.name)}
            className={cn(
              "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors w-full",
              "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground",
              isExpanded && "bg-secondary/50",
            )}
          >
            <item.icon className="h-4 w-4 mr-3" />
            {!isCollapsed && (
              <>
                <span className="flex-1">{item.name}</span>
                <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronLeft className="h-4 w-4" />
                </motion.div>
              </>
            )}
          </button>
          <AnimatePresence>
            {isExpanded && !isCollapsed && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="ml-4 mt-1 space-y-1">
                  {item.submenu.map((subItem) => (
                    <Link
                      key={subItem.name}
                      href={subItem.href}
                      onClick={onNavItemClick}
                      className={cn(
                        "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        "hover:bg-secondary/50",
                        pathname === subItem.href ? "bg-secondary text-secondary-foreground" : "text-muted-foreground",
                      )}
                    >
                      <subItem.icon className="h-4 w-4 mr-3" />
                      <span>{subItem.name}</span>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )
    }

    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          {item.href ? (
            <Link
              href={item.href}
              onClick={onNavItemClick}
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "hover:bg-secondary/50",
                pathname === item.href ? "bg-secondary text-secondary-foreground" : "text-muted-foreground",
                isCollapsed && "justify-center px-2",
              )}
            >
              <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          ) : (
            <div
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground",
                isCollapsed && "justify-center px-2",
              )}
            >
              <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
              {!isCollapsed && <span>{item.name}</span>}
            </div>
          )}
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
        {/* Mobile Menu Button */}
        <button
          className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-background rounded-md shadow-md hover:bg-secondary/50 transition-colors"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label="Toggle sidebar"
        >
          {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Overlay for mobile */}
        {isMobileOpen && (
          <div className="fixed inset-0 bg-black/50 z-10 lg:hidden" onClick={() => setIsMobileOpen(false)} />
        )}

        {/* The key change is here - use display classes to truly hide the sidebar on mobile */}
        <div className={cn(
          "hidden lg:block", // Hide on mobile (<lg), show on desktop (≥lg)
          isMobileOpen ? "!block" : "" // Override to show if mobile menu is open
        )}>
          <motion.div
            ref={sidebarRef}
            className={cn(
              "fixed inset-y-0 left-0 z-20 flex flex-col bg-background border-r transition-all duration-300 ease-in-out lg:static",
              isCollapsed ? "w-[72px]" : "w-72",
            )}
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.3 }}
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
            <div className="flex-1 overflow-auto py-4">
              <nav className="flex-1 space-y-1 px-2">
                {navigation.map((item) => (
                  <NavItem key={item.name} item={item} onNavItemClick={handleNavItemClick} />
                ))}
              </nav>
            </div>
            <div className="border-t border-border p-2">
              <nav className="space-y-1">
                {bottomNavigation.map((item) => (
                  <NavItem key={item.name} item={item} isBottom onNavItemClick={handleNavItemClick} />
                ))}
              </nav>
            </div>
          </motion.div>
        </div>
      </>
    </TooltipProvider>
  )
}
