import AdminProtection from '@/app/components/AdminProtection'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import React, { Suspense } from 'react'
import { Separator } from '@/components/ui/separator'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { MemberPayments } from './components/MemberPayments'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'


export default function page() {
  return (
    <AdminProtection>
    <SidebarProvider>
    {/* <AppSidebar /> */}
    <SidebarInset>
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">
                 Manage Active Loans
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Active Loans</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      
      <div className="flex flex-1 flex-col gap-4 p-4 pt-2">
      <Suspense fallback={<SkeletonLoader/>}>
      <MemberPayments />
      </Suspense>
      </div>
    </SidebarInset>
  </SidebarProvider>
  </AdminProtection>
  )
}
