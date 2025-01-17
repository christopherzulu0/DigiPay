'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import BottomNavigation from './components/BottomNavigation'

const queryClient = new QueryClient()

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen pb-20 overflow-x-hidden">
        {children}
      </div>
      <BottomNavigation/>
    </QueryClientProvider>
  )
}

