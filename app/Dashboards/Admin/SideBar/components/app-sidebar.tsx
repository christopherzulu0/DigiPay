"use client"

import * as React from "react"
import {
  BookOpen,
  Bot,
  Command,
  Frame,
  LifeBuoy,
  Map,
  PieChart,
  Send,
  Settings2,
  SquareTerminal,
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavMain } from "./nav-main"
import { NavProjects } from "./nav-projects"
import { NavSecondary } from "./nav-secondary"
import { NavUser } from "./nav-user"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "User Management",
      // url: "#",
      icon: SquareTerminal,
      isActive: true,
      allowedRoles: ['ADMIN'],
      items: [
        {
          title: "Manage Users",
          url: "/Dashboards/Admin/UserManagement",
          allowedRoles: ['ADMIN'],
        },
        // {
        //   title: "Manage User Roles",
        //   url: "/Dashboards/Admin/manage-roles",
        //   // url: "#",

        //   allowedRoles: ['ADMIN'],
        // },
      ],
    },
    {
      title: "Loans",
      // url: "#",
      icon: Bot,
      allowedRoles: ['ADMIN', 'LOAN_APPROVER'],
      items: [
        {
          title: "Loan Requests",
          url: "/Dashboards/Admin/ManageLoans",
          allowedRoles: ['ADMIN', 'LOAN_APPROVER'],
        },
        {
          title: "Active Loans",
          url: "/Dashboards/Admin/ManageLoans/active",
          // url: "#",
          allowedRoles: ['ADMIN', 'LOAN_APPROVER'],
        },
     
        {
          title: "Loan History",
          url: "/Dashboards/Admin/ManageLoans/history",
          // url: "#",
          allowedRoles: ['ADMIN', 'LOAN_APPROVER'],
        },
        {
          title: "Loan Disbursements",
          url: "/Dashboards/Admin/ManageLoans/Disbursements",
          // url: "#",
          allowedRoles: ['ADMIN', 'LOAN_APPROVER'],
        },
      ],
    },
    {
      title: "Contributions",
      // url: "#",
      icon: BookOpen,
      allowedRoles: ['ADMIN', 'CONTRIBUTION_APPROVER'],
      items: [
        {
          title: "Manage Contributions",
          url: "/Dashboards/Admin/ManageContributions",
          allowedRoles: ['ADMIN', 'CONTRIBUTION_APPROVER'],
        },
        {
          title: "Contribution History",
          url: "/Dashboards/Admin/ManageContributions/history",
          // url: "#",
          allowedRoles: ['ADMIN', 'CONTRIBUTION_APPROVER'],
        },
        
        {
          title: "Contribution Payments",
          url: "/Dashboards/Admin/ManageContributions/payments",
          // url: "#",
          allowedRoles: ['ADMIN', 'CONTRIBUTION_APPROVER'],
        },
      ],
    },
    {
      title: "KYC",
      //url: "/Dashboards/Admin/ManageKyc",
      icon: Settings2,
      allowedRoles: ['ADMIN', 'KYC_APPROVER'],
      items: [
        {
          title: "KYC Submissions",
          url: "/Dashboards/Admin/ManageKyc",
          allowedRoles: ['ADMIN', 'KYC_APPROVER'],
        },
        // {
        //   title: "KYC Approvals",
        //   url: "/Dashboards/Admin/ManageKyc/approvals",
        //   // url: "#",
        //   allowedRoles: ['ADMIN', 'KYC_APPROVER'],
        // },
        // {
        //   title: "Pending Kyc's",
        //   url: "/Dashboards/Admin/ManageKyc/pending",
        //   // url: "#",
        //   allowedRoles: ['ADMIN', 'KYC_APPROVER'],
        // },
        {
          title: "Rejected Kyc's",
          url: "/Dashboards/Admin/ManageKyc/rejected",
          // url: "#",
          allowedRoles: ['ADMIN', 'KYC_APPROVER'],
        },
        // {
        //   title: "Kyc Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN', 'KYC_APPROVER'],
        // },
      ],
    },
    {
      title: "Dependants",
      // url: "#",
      icon: BookOpen,
      allowedRoles: ['ADMIN'],
      items: [
        {
          title: "Manage Dependants",
          url: "/Dashboards/Admin/ManageDependants",
          allowedRoles: ['ADMIN'],
        },
        // {
        //   title: "Dependant Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
      ],
    },
    {
      title: "Reports",
      // url: "#",
      icon: BookOpen,
      allowedRoles: ['ADMIN'],
      items: [
        {
          title: "Manage Reports",
          url: '/Dashboards/Admin/ManageReports',
          allowedRoles: ['ADMIN'],
        },
        // {
        //   title: "Financial Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "User Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "Loan Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "Contribution Reports",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
      ],
    },
    {
      title: "Banks",
      // url: "#",
      icon: BookOpen,
      allowedRoles: ['ADMIN'],
      items: [
        {
          title: "Manage Banks",
          url: '/Dashboards/Admin/Settings/Banks',
          allowedRoles: ['ADMIN'],
        },
        
      ],
    },
    {
      title: "Analytics",
      url: "/Dashboards/Admin/ManageAnalytics",
      icon: BookOpen,
      allowedRoles: ['ADMIN'],
      items: [
        // {
        //   title: "User Analytics",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "Loan Analytics",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "Kyc Analytics",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
        // {
        //   title: "Contribution Analytics",
        //   // url: "#",
        //   allowedRoles: ['ADMIN'],
        // },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Member Dashboard",
      url: "/Dashboards/Member",
      icon: SquareTerminal,
      allowedRoles: ['ADMIN', 'MEMBER'],
    },
  ],
  System: [
    // {
    //   name: "Payment Gateways",
    //   // url: "#",
    //   icon: Frame,
    //   allowedRoles: ['ADMIN'],
    // },
    // {
    //   name: "Auth Providers",
    //   // url: "#",
    //   icon: PieChart,
    //   allowedRoles: ['ADMIN'],
    // },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: userRole, isLoading, error } = useQuery({
    queryKey: ['userRole'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/auth/user-role')
        console.log('API Response:', response.data)
        return response.data.role
      } catch (error) {
        console.error('Error fetching role:', error)
        throw error
      }
    },
  })

  console.log('Current user role:', userRole)

  // Filter menu items based on user role
  const filteredNavMain = React.useMemo(() => {
    if (!userRole) return []

    console.log('Filtering menu items for role:', userRole)
    return data.navMain.filter(item => {
      const isAdmin = userRole === 'ADMIN'
      // Show item if user is admin or if the item's allowedRoles includes user's role
      const hasAccess = isAdmin || (item.allowedRoles && item.allowedRoles.includes(userRole))
      console.log(`Menu "${item.title}": isAdmin=${isAdmin}, hasAccess=${hasAccess}, allowedRoles=${item.allowedRoles?.join(',')}`)
      
      if (!hasAccess) return false

      // Clone the item and filter its subitems
      const filteredItem = {
        ...item,
        items: item.items?.filter(subItem => {
          const hasSubAccess = isAdmin || (subItem.allowedRoles && subItem.allowedRoles.includes(userRole))
          console.log(`  Submenu "${subItem.title}": hasAccess=${hasSubAccess}, allowedRoles=${subItem.allowedRoles?.join(',')}`)
          return hasSubAccess
        })
      }

      return filteredItem.items && filteredItem.items.length > 0
    })
  }, [userRole])

  const filteredNavSecondary = React.useMemo(() => {
    if (!userRole) return []
    
    return data.navSecondary.filter(item => {
      const isAdmin = userRole === 'ADMIN'
      const hasAccess = isAdmin || (item.allowedRoles && item.allowedRoles.includes(userRole))
      console.log(`Secondary "${item.title}": isAdmin=${isAdmin}, hasAccess=${hasAccess}, allowedRoles=${item.allowedRoles?.join(',')}`)
      return hasAccess
    })
  }, [userRole])

  const filteredSystem = React.useMemo(() => {
    if (!userRole) return []
    
    return data.System.filter(item => {
      const isAdmin = userRole === 'ADMIN'
      const hasAccess = isAdmin || (item.allowedRoles && item.allowedRoles.includes(userRole))
      console.log(`System "${item.name}": isAdmin=${isAdmin}, hasAccess=${hasAccess}, allowedRoles=${item.allowedRoles?.join(',')}`)
      return hasAccess
    })
  }, [userRole])

  if (isLoading) {
    return (
      <Sidebar variant="inset" {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <div className="space-y-4 p-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        </SidebarContent>
      </Sidebar>
    )
  }

  if (error) {
    console.error('Error loading menu:', error)
    return <div>Error loading menu</div>
  }

  if (!userRole) {
    console.log('No user role available')
    return <div>No role available</div>
  }

  console.log('Filtered menu items:', {
    main: filteredNavMain.length,
    secondary: filteredNavSecondary.length,
    system: filteredSystem.length
  })

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/Dashboards/Admin">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">DigiPay</span>
                  <span className="truncate text-xs">Enterprise</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
        <NavProjects projects={filteredSystem} />
        <NavSecondary items={filteredNavSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
