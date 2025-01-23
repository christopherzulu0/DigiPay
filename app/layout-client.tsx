"use client"

import { QueryClient, QueryClientProvider } from 'react-query'
import { ReactNode, useState, useEffect } from 'react'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from "@/components/ui/toaster"

export default function ClientLayout({
  children,
  session
}: {
  children: ReactNode
  session: any
}) {
  const [queryClient] = useState(() => new QueryClient())
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return null // or a loading spinner
  }

  return (
    <ClerkProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ClerkProvider>
  )
}

