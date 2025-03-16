'use client'
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { LucideIcon } from "lucide-react"
import { useState } from "react"
import {
  Users,
  PiggyBank,
  Banknote,
  FileText,
  Settings,
  Bell,
  UserPlus,
  MessageSquare,
  LayoutDashboard,
  Building,
  UserCog,
  FileSpreadsheet,
  FolderPlus,
  User,
  CheckSquare,
  ChevronDown,
  ChevronRight,
} from "lucide-react"

interface NavItem {
  name: string
  href?: string
  icon: LucideIcon
  color: string
  submenu?: NavItem[]
}

const navItems: NavItem[] = [
  {
    name: "Dashboards",
    icon: LayoutDashboard,
    color: "text-blue-500",
    submenu: [
      { name: "Admin Dashboard", href: "/cooperative/dashboards/admin", icon: LayoutDashboard, color: "text-blue-500" },
      { name: "Group Dashboard", href: "/cooperative/dashboards/group-admin", icon: LayoutDashboard, color: "text-blue-500" },
      { name: "Loan Dashboard", href: "/cooperative/dashboards/loan-admin", icon: LayoutDashboard, color: "text-blue-500" },
      { name: "Contribution Dashboard", href: "/cooperative/dashboards/contribution-admin", icon: LayoutDashboard, color: "text-blue-500" },
      { name: "Member Dashboard", href: "/cooperative/dashboards/member", icon: LayoutDashboard, color: "text-blue-500" },
    ]
  },
  {
    name: "Member Management",
    icon: Users,
    color: "text-green-500",
    submenu: [
      { name: "Members List", href: "/cooperative/members", icon: Users, color: "text-green-500" },
      { name: "Add Members", href: "/cooperative/membersadd", icon: UserPlus, color: "text-pink-500" },
    ]
  },
  {
    name: "Financial Management",
    icon: Banknote,
    color: "text-yellow-500",
    submenu: [
      {
        name: "Contributions",
        icon: PiggyBank,
        color: "text-yellow-500",
        submenu: [
          { name: "Contribution List", href: "/cooperative/contributions", icon: PiggyBank, color: "text-yellow-500" },
          { name: "Contribution History", href: "/cooperative/contribution-history", icon: FileText, color: "text-yellow-500" },
          { name: "Contribution Payments", href: "/cooperative/contribution-payments", icon: Banknote, color: "text-yellow-500" },
        
        ]
      },
      {
        name: "Loans",
        icon: Banknote,
        color: "text-purple-500",
        submenu: [
          { name: "Active Loans", href: "/cooperative/active-loans", icon: Banknote, color: "text-purple-500" },
          { name: "Loan History", href: "/cooperative/loan-history", icon: FileText, color: "text-purple-500" },
          { name: "Loan Disbursement", href: "/cooperative/loan-disbursement", icon: Banknote, color: "text-purple-500" },
        ]
      },
    ]
  },
  {
    name: "Group Management",
    icon: Building,
    color: "text-indigo-500",
    submenu: [
      { name: "Group Settings", href: "/cooperative/groups", icon: Users, color: "text-indigo-500" },
      // { name: "Create Group", href: "/cooperative/groups/create", icon: FolderPlus, color: "text-green-500" },
      // { name: "Join Group", href: "/cooperative/groups/join", icon: UserPlus, color: "text-blue-500" },
    ]
  },
  {
    name: "Approvals",
    icon: CheckSquare,
    color: "text-cyan-500",
    submenu: [
      { name: "KYC Approvals", href: "/cooperative/kyc-approvals", icon: UserCog, color: "text-cyan-500" },
      { name: "Loan Approvals", href: "/cooperative/loan-approvals", icon: FileSpreadsheet, color: "text-emerald-500" },
      { name: "Members Approval", href: "/cooperative/members-approvals", icon: FileSpreadsheet, color: "text-blue-500" },
    ]
  },
  {
    name: "Communication",
    icon: MessageSquare,
    color: "text-orange-500",
    submenu: [
      { name: "Announcements", href: "/cooperative/announcements", icon: MessageSquare, color: "text-orange-500" },
      // { name: "Notifications", href: "/cooperative/notifications", icon: Bell, color: "text-red-500" },
    ]
  },
  { name: "Reports", href: "/cooperative/reports", icon: FileText, color: "text-indigo-500" },
  // { name: "Settings", href: "/cooperative/settings", icon: Settings, color: "text-gray-500" },
]

interface NavItemProps {
  item: NavItem
  pathname: string
  level?: number
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full min-h-screen w-full lg:w-64 bg-background border-r">
      <div className="flex items-center justify-center h-16 border-b">
        <h1 className="text-xl font-semibold">Co-op Dashboard</h1>
      </div>
      <ScrollArea className="flex-1 px-2">
        <nav className="flex flex-col gap-2 p-2">
          {navItems.map((item) => (
            <NavItem key={item.name} item={item} pathname={pathname} />
          ))}
        </nav>
      </ScrollArea>
    </div>
  )
}

function NavItem({ item, pathname, level = 0 }: NavItemProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isActive = item.href ? pathname === item.href : false
  const hasSubmenu = Array.isArray(item.submenu) && item.submenu.length > 0
  
  if (hasSubmenu) {
    return (
      <div className="space-y-1">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-between text-left font-normal",
            "transition-all duration-200 ease-in-out",
            "flex items-center py-2 px-3 rounded-lg",
            "hover:bg-muted/50"
          )}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="flex items-center">
            <item.icon className={cn("w-4 h-4 mr-2", item.color)} />
            <span className="truncate">{item.name}</span>
          </span>
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
        {isOpen && hasSubmenu && (
          <div className="pl-4 space-y-1">
            {item.submenu!.map((subItem) => (
              <NavItem
                key={subItem.name}
                item={subItem}
                pathname={pathname}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link href={item.href || "#"} passHref>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        className={cn(
          "w-full justify-start text-left font-normal",
          "transition-all duration-200 ease-in-out",
          "flex items-center py-2 px-3 rounded-lg",
          isActive && "bg-muted",
          "hover:bg-muted/50",
          level > 0 && "text-sm"
        )}
      >
        <item.icon className={cn("w-4 h-4 mr-2", item.color)} />
        <span className="truncate">{item.name}</span>
      </Button>
    </Link>
  )
}

