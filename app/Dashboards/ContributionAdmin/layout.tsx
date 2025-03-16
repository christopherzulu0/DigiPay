'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import BottomNavigation from './components/BottomNavigation'
import Sidebar from './side-bar'
import { TopNav } from './components/top-nav'


const queryClient = new QueryClient()

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex">
                <Sidebar />
                <div className="flex-1">
                  <TopNav />
                  <div className="container mx-auto p-6 max-w-7xl">
                    <main className="w-full">{children}</main>
                  </div>
                </div>
              </div>
       <BottomNavigation />
    </QueryClientProvider>
  )
}

