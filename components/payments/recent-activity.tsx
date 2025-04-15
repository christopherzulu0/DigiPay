"use client"

import { useState } from "react"
import { ArrowUpRight, ArrowDownRight, MoreHorizontal, Eye } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useQuery } from "@tanstack/react-query"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Payment {
  id: string
  date: string
  amount: number
  status: string
  payer?: string
  payee?: string
  reference: string
  category?: string
  gateway?: string
  group?: string
}

interface Activity {
  id: string
  type: "payment_in" | "payment_out"
  amount: number
  description: string
  time: string
  status: "completed" | "pending" | "failed"
  reference: string
  payment: Payment
}

interface RecentActivityProps {
  isLoading?: boolean
}

export function RecentActivity({ isLoading = false }: RecentActivityProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  // Fetch contributions (payments in)
  const { data: contributionsData } = useQuery({
    queryKey: ["recent-contributions"],
    queryFn: async () => {
      const response = await fetch("/api/contributions?page=1&pageSize=5")
      if (!response.ok) throw new Error("Failed to fetch contributions")
      return response.json()
    },
  })

  // Fetch loan disbursements (payments out)
  const { data: disbursementsData } = useQuery({
    queryKey: ["recent-disbursements"],
    queryFn: async () => {
      const response = await fetch("/api/loan-disbursements?page=1&pageSize=5")
      if (!response.ok) throw new Error("Failed to fetch disbursements")
      return response.json()
    },
  })

  // Fetch loan payments (payments in)
  const { data: loanPaymentsData } = useQuery({
    queryKey: ["recent-loan-payments"],
    queryFn: async () => {
      const response = await fetch("/api/loans/payment?page=1&pageSize=5")
      if (!response.ok) throw new Error("Failed to fetch loan payments")
      return response.json()
    },
  })

  // Combine and format activities
  const activities: Activity[] = [
    ...(contributionsData?.payments.map((payment: Payment) => ({
      id: `cont-${payment.id}`,
      type: "payment_in" as const,
      amount: payment.amount,
      description: `Contribution from ${payment.payer}`,
      time: new Date(payment.date).toLocaleDateString(),
      status: payment.status.toLowerCase() as "completed" | "pending" | "failed",
      reference: payment.reference,
      payment: payment,
    })) || []),
    ...(disbursementsData?.payments.map((payment: Payment) => ({
      id: `disb-${payment.id}`,
      type: "payment_out" as const,
      amount: payment.amount,
      description: `Loan disbursement to ${payment.payee}`,
      time: new Date(payment.date).toLocaleDateString(),
      status: payment.status.toLowerCase() as "completed" | "pending" | "failed",
      reference: payment.reference,
      payment: payment,
    })) || []),
    ...(loanPaymentsData?.payments.map((payment: Payment) => ({
      id: `loan-${payment.id}`,
      type: "payment_in" as const,
      amount: payment.amount,
      description: `Loan payment from ${payment.payer}`,
      time: new Date(payment.date).toLocaleDateString(),
      status: payment.status.toLowerCase() as "completed" | "pending" | "failed",
      reference: payment.reference,
      payment: payment,
    })) || []),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())

  const getStatusBadge = (status: "completed" | "pending" | "failed") => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500 hover:bg-green-600">Completed</Badge>
      case "pending":
        return (
          <Badge variant="outline" className="text-yellow-600 border-yellow-600 hover:bg-yellow-100">
            Pending
          </Badge>
        )
      case "failed":
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const viewActivityDetails = (activity: Activity) => {
    setSelectedActivity(activity)
    setIsDetailsOpen(true)
  }

  return (
    <Card className="overflow-hidden border-0 shadow-md">
      <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-b">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest payment transactions</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {activities.map((activity) => (
              <div key={activity.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${
                        activity.type === "payment_in"
                          ? "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300"
                          : "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300"
                      }`}
                    >
                      {activity.type === "payment_in" ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => viewActivityDetails(activity)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className="font-semibold">K {activity.amount.toLocaleString()}</p>
                  {getStatusBadge(activity.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
            <DialogDescription>Detailed information about payment</DialogDescription>
          </DialogHeader>
          {selectedActivity && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Reference</p>
                  <p className="text-sm">{selectedActivity.reference}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date</p>
                  <p className="text-sm">{selectedActivity.time}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Amount</p>
                  <p className="text-sm">K {selectedActivity.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <div className="text-sm">{getStatusBadge(selectedActivity.status)}</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-sm">{selectedActivity.description}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

