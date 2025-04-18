'use client'

import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import { metadata } from './layout.server'

import '../globals.css'

export default function CooperativeLayout({
  children,
}: {
  children: React.ReactNode
}) {

  const router = useRouter()
  const { userId, isLoaded, isSignedIn } = useAuth()  
const [hasPermission, setHasPermission] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      toast.error("You must be signed in to create a group")
      setShouldRedirect(true)
      return
    }

    const checkPermission = async () => {
      try {
        const response = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "cooperatives.view"
          })
        })

        if (!response.ok) {
          throw new Error("Failed to check permission")
        }

        const data = await response.json()
        console.log("Permission check response:", data)
        setHasPermission(data.hasPermission)
      } catch (error) {
        console.error("Error checking permission:", error)
        setHasPermission(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkPermission()
  }, [isLoaded, isSignedIn])

  useEffect(() => {
    if (shouldRedirect) {
      router.push("/sign-in")
    }
  }, [shouldRedirect, router])


if (!hasPermission) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
        <p className="text-gray-600 mb-6">
          You don't have permission to view cooperative dashboard . Please contact your administrator.
        </p>
        <Button onClick={() => router.push("/Dashboards/Member")}>
          Return to Member Dashboard
        </Button>
      </div>
    </div>
  )
}
  
  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row min-h-screen">
        <div className="hidden lg:block">
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}


