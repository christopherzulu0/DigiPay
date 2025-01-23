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
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Manage Users",
          url: "/Dashboards/Admin/UserManagement",
        },
        {
          title: "Manage User Roles",
          // url: "/Dashboards/Admin/manage-roles",
          url:"#"
        },
        
      ],
    },
    {
      title: "Loans",
      url: "#",
      icon: Bot,
      
      items: [
        {
            title: "Manage Loans",
            url: "/Dashboards/Admin/ManageLoans",
          },
        {
          title: "Active Loans",
          // url: "/Dashboards/Admin/ManageLoans/active",
          url:"#"
        },
        {
          title: "Loan Requests",
          // url: "/Dashboards/Admin/ManageLoans/requests",
          url:"#"
        },
        {
          title: "Loan History",
          // url: "/Dashboards/Admin/ManageLoans/history",
          url:"#"
        },
        {
            title: "Loan Disbursements",
            url: "/Dashboards/Admin/ManageLoans/Disbursements",
          },
      ],
    },
    {
      title: "Contributions",
      url: "#",
      icon: BookOpen,
      items: [
        {
            title: "Manage Contributions",
            url: "/Dashboards/Admin/ManageContributions",
          },
        {
          title: "Contribution History",
          // url: "/Dashboards/Admin/ManageContributions/history",
          url:"#"
        },
        {
          title: "Set Monthly Limit",
          // url: "/Dashboards/Admin/ManageContributions/monthly-limit",
          url:"#"
        },
        {
          title: "Pending Contributions",
          // url: "/Dashboards/Admin/ManageContributions/pending",
          url:"#"
        },
        {
          title: "Contribution Payments",
          // url: "/Dashboards/Admin/ManageContributions/payments",
          url:"#"
        },
      ],
    },
    {
      title: "KYC",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "KYC Submissions",
          url: "/Dashboards/Admin/ManageKyc",
        },
        {
          title: "KYC Approvals",
          // url: "/Dashboards/Admin/ManageKyc/approvals",
          url:"#"
        },
        {
          title: "Pending Kyc's",
          // url: "/Dashboards/Admin/ManageKyc/pending",
          url:"#"
        },
        {
          title: "Rejected Kyc's",
          // url: "/Dashboards/Admin/ManageKyc/rejected",
          url:"#"
        },
        {
            title: "Kyc Reports",
            url: "#",
          },
      ],
    },
    {
        title: "Dependants",
        url: "#",
        icon: BookOpen,
        items: [
          {
            title: " Manage Dependants",
            url: "/Dashboards/Admin/ManageDependants",
          },
          {
            title: "Dependant Reports",
            url: "#",
          },
    
        ],
      },
      {
        title: "Reports",
        url: "#",
        icon: BookOpen,
        items: [
            {
              title:"Manage Reports",
              url:'/Dashboards/Admin/ManageReports'
            },
          {
            title: "Financial Reports",
            url: "#",
          },
          {
            title: "User Reports",
            url: "#",
          },
          {
            title: "Loan Reports",
            url: "#",
          },
          {
            title: "Contribution Reports",
            url: "#",
          },
        ],
      },
      {
        title: "Analytics",
        url: "/Dashboards/Admin/ManageAnalytics",
        icon: BookOpen,
        items: [
          {
            title: "User Analytics",
            url: "#",
          },
          {
            title: "Loan Analytics",
            url: "#",
          },
          {
            title: "Kyc Analytics",
            url: "#",
          },
          {
            title: "Contribution Analytics",
            url: "#",
          },
        ],
      },
  ],
  navSecondary: [
    {
      title: "Member Dashboard",
      url: "/Dashboards/Member",
      icon:SquareTerminal,
    },
  ],
  System: [
    {
      name: "Payment Gateways",
      url: "#",
      icon: Frame,
    },
    {
      name: "Auth Providers",
      url: "#",
      icon: PieChart,
    },
   
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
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
        <NavMain items={data.navMain} />
        <NavProjects projects={data.System} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
