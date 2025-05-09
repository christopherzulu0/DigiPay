'use client'

import "./globals.css"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "../../components/sidebars/administrator/sidebar"
import { TopNav } from "@/components/top-nav"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SettingsProvider } from "@/contexts/settings-context"
import type React from "react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@clerk/nextjs"
import { useRouter } from "next/navigation"

const inter = Inter({ subsets: ["latin"] })

export default function SuperUserLayout({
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
            permission: "dashboard.view"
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


if (isLoading) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
      <div className="text-center max-w-md p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-blue-600 mb-4">Checking Permissions...</h1>
        <div className="flex justify-center mb-6">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
        <p className="text-gray-600">
          Verifying your access privileges for the Administrator Dashboard. This will only take a moment.
        </p>
      </div>
    </div>
  )
}

if (!hasPermission) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
      <div className="text-center max-w-md p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-amber-600 mb-4">Permission Required</h1>
        <p className="text-gray-700 mb-4">
          The Administrator Dashboard requires special access privileges that are not currently assigned to your account.
        </p>
        <p className="text-gray-600 mb-6">
          This area is reserved for system administrators who manage user permissions, system settings, and other administrative functions.
        </p>
        <div className="space-y-4">
          <p className="text-sm text-gray-500 italic">
            If you believe you should have access, please contact your system administrator with your username and the specific role you need.
          </p>
          <Button 
            onClick={() => router.push("/Dashboards/Member")}
            className="w-full"
          >
            Go to Member Dashboard
          </Button>
        </div>
      </div>
    </div>
  )
}

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <SettingsProvider>
        <TooltipProvider delayDuration={0}>
          <div className="min-h-screen flex">
            <Sidebar />
            <div className="flex-1">
              <TopNav />
              <div className="container mx-auto p-6 max-w-7xl">
                <main className="w-full">{children}</main>
              </div>
            </div>
          </div>
        </TooltipProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}
