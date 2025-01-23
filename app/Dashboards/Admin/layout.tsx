'use client'

import AdminProtection from '@/app/components/AdminProtection'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    
    <QueryClientProvider client={queryClient}>
      {/* Your existing layout */}
      <AdminProtection>
      {children}
      </AdminProtection>
    </QueryClientProvider>
    
  )
}

