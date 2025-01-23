'use client'

import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import axios from 'axios'

type UserRole = 'MEMBER' | 'ADMIN' | 'GUEST' | 'KYC_APPROVER' | 'LOAN_APPROVER' | 'CONTRIBUTION_APPROVER'

interface RoleResponse {
  role: UserRole
}

// Create a client
const queryClient = new QueryClient()

function PendingApprovalContent() {
  const { user, isLoaded } = useUser()
  const router = useRouter()

  useQuery({
    queryKey: ['userRole', user?.id],
    queryFn: async (): Promise<RoleResponse> => {
      const { data } = await axios.get<RoleResponse>('/api/auth/user-role')
      if (data.role === 'MEMBER') {
        router.push('/Dashboards/Member')
      } else if (data.role === 'ADMIN' || data.role === 'CONTRIBUTION_APPROVER' || data.role === 'KYC_APPROVER' || data.role === 'LOAN_APPROVER') {
        router.push('/Dashboards/Admin')
      }
      return data
    },
    enabled: !!user?.id && isLoaded,
    refetchInterval: 1000 // Poll every second
  })

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in')
    }
  }, [isLoaded, user, router])

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="max-w-md p-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Account Pending Approval</h1>
        <p className="text-gray-600 mb-6">
          Your account is currently under review. You will be notified via email once your account has been approved.
        </p>
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Status: Pending Review</span>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push('/sign-in')}
          >
            Back to Sign In
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default function PendingApproval() {
  return (
    <QueryClientProvider client={queryClient}>
      <PendingApprovalContent />
    </QueryClientProvider>
  )
}