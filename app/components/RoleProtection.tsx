'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import axios, { AxiosError } from 'axios'
import { SkeletonLoader } from './SkeletonLoader'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Define the exact roles we want to allow
type UserRole = 'ADMIN' | 'GROUP_ADMIN' | 'CONTRIBUTION_ADMIN' | 'LOAN_ADMIN' | 'GROUP_MEMBER' | 'GUEST'

interface RoleProtectionProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

export default function RoleProtection({ children, allowedRoles = ['ADMIN', 'GROUP_ADMIN', 'GROUP_MEMBER', 'CONTRIBUTION_ADMIN', 'LOAN_ADMIN', 'KYC_ADMIN'] }: RoleProtectionProps) {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [showDialog, setShowDialog] = useState(false)
  const [countdown, setCountdown] = useState(6)
  const [shouldRedirect, setShouldRedirect] = useState(false)
  const [errorMessage, setErrorMessage] = useState("You do not have the required permissions to access this page.")

  const { data: userRole, isError } = useQuery({
    queryKey: ['userRole', user?.id],
    queryFn: async () => {
      if (!user?.id) return null
      
      try {
        const response = await axios.get('/api/auth/user-role')
        return response.data.role
      } catch (error) {
        if (error instanceof AxiosError) {
          if (error.response?.status === 403) {
            setErrorMessage("You do not have the required permissions to access this page.")
          } else if (error.response?.status === 401) {
            setErrorMessage("You must be logged in to access this page.")
          } else {
            setErrorMessage("An error occurred while checking your permissions.")
          }
          setShowDialog(true)
        }
        throw error
      }
    },
    enabled: !!user?.id && isLoaded,
    retry: false
  })

  useEffect(() => {
    if (!isLoaded) return
    
    if (!user) {
      setErrorMessage("You must be logged in to access this page.")
      setShowDialog(true)
      return
    }

    if (userRole && !allowedRoles.includes(userRole)) {
      setErrorMessage("You do not have the required permissions to access this page.")
      setShowDialog(true)
    }
  }, [user, userRole, allowedRoles, isLoaded])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (showDialog) {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            setShouldRedirect(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [showDialog])

  useEffect(() => {
    if (shouldRedirect) {
      router.push('/')
    }
  }, [shouldRedirect, router])

  if (!isLoaded) {
    return <SkeletonLoader />
  }

  if (showDialog) {
    return (
      <AlertDialog open={showDialog} onOpenChange={() => {}}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Access Denied</AlertDialogTitle>
            <AlertDialogDescription>
              {errorMessage}
              <br />
              Redirecting to home page in {countdown} seconds...
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
} 