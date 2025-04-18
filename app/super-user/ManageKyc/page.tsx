'use client'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import React from 'react'
import { Separator } from '@/components/ui/separator'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'

import Kyc from './components/Kyc'



export default function page() {
  return (

      <>
    

      
      <div className="flex flex-1 flex-col gap-4 p-4 pt-2">
     <Kyc/>
      </div>
      </>
  
  )
}
