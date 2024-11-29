"use client"

import { QueryClient, QueryClientProvider } from 'react-query'
import Providers from "./providers"
import { ReactNode, useState } from 'react'

export default function ClientLayout({
  children,
}: {
  children: ReactNode
}) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <Providers>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </Providers>
  )
}

