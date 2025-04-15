"use client"

import { useState, useEffect } from "react"
import { ArrowDown, ArrowUp } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function TransactionsSummary() {
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData] = useState(null)

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setData({
        totalIncoming: 1250000.75,
        totalOutgoing: 875000.5,
        netBalance: 375000.25,
        percentageChange: 12.5,
      })
      setIsLoading(false)
    }, 1000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <Card className="overflow-hidden border-0 shadow-md">
      <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border-b">
        <CardTitle className="text-lg">Transaction Summary</CardTitle>
        <CardDescription>Overview of your financial activity</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Incoming</p>
            {isLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                ₦{data.totalIncoming.toLocaleString()}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Outgoing</p>
            {isLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                ₦{data.totalOutgoing.toLocaleString()}
              </p>
            )}
          </div>
        </div>
        <div className="mt-6 pt-6 border-t">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Net Balance</p>
              {isLoading ? (
                <Skeleton className="h-8 w-32" />
              ) : (
                <p className="text-3xl font-bold">₦{data.netBalance.toLocaleString()}</p>
              )}
            </div>
            {isLoading ? (
              <Skeleton className="h-10 w-10 rounded-full" />
            ) : (
              <div
                className={`p-2 rounded-full ${data.percentageChange >= 0 ? "bg-green-100 dark:bg-green-900" : "bg-red-100 dark:bg-red-900"}`}
              >
                {data.percentageChange >= 0 ? (
                  <ArrowUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                ) : (
                  <ArrowDown className="h-6 w-6 text-red-600 dark:text-red-400" />
                )}
              </div>
            )}
          </div>
          {!isLoading && (
            <p className="text-sm text-muted-foreground mt-1">
              {data.percentageChange >= 0 ? "+" : ""}
              {data.percentageChange}% from last month
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

