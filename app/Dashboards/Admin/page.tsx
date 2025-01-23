import React from 'react'
import Sidebar from '../Admin/SideBar/Sidebar'
import AdminProtection from '@/app/components/AdminProtection'

export default function Admin() {
  return (
   <>
   <AdminProtection>
   <Sidebar/>
   </AdminProtection>
   </>
  )
}
