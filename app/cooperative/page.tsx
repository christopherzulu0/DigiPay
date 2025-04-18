'use client'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LoanCalculator } from "@/components/loan-calculator"
import { FinancialOverview } from "@/components/financial-overview"
import { MemberActivityFeed } from "@/components/member-activity-feed"
import { NotificationCenter } from "@/components/notification-center"
import { InteractiveCalendar } from "@/components/interactive-calendar"
import MonthlyContributionCooperative from "./HomeComponents/MonthlyContributionCooperative"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"

export default function DashboardPage() {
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
          Return to Dashboard
        </Button>
      </div>
    </div>
  )
}
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard Overview</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MonthlyContributionCooperative/>
      </div>

      {/* <div className="grid gap-6 md:grid-cols-2">
        <FinancialOverview />
        <LoanCalculator />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <MemberActivityFeed />
        <NotificationCenter />
        <InteractiveCalendar />
      </div> */}
    </div>
  )
}

