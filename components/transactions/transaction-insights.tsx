"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowUpRight, TrendingDown, TrendingUp, AlertTriangle, Info } from "lucide-react"

export function TransactionInsights() {
  const [isLoading, setIsLoading] = useState(true)
  const [insights, setInsights] = useState([])

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setInsights([
        {
          id: 1,
          title: "Increased Contribution Activity",
          description: "Your monthly contributions have increased by 15% compared to last month.",
          type: "positive",
          icon: <TrendingUp className="h-5 w-5 text-green-500" />,
          action: "View contributions",
        },
        {
          id: 2,
          title: "Loan Repayment Due Soon",
          description: "You have a loan repayment of ₦25,000 due in 5 days.",
          type: "warning",
          icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
          action: "Make payment",
        },
        {
          id: 3,
          title: "Unusual Withdrawal Activity",
          description: "There were 3 withdrawals in the past week, which is higher than your usual pattern.",
          type: "negative",
          icon: <TrendingDown className="h-5 w-5 text-red-500" />,
          action: "Review activity",
        },
        {
          id: 4,
          title: "New Interest Rate Applied",
          description: "Your savings account interest rate has been updated to 5.2% per annum.",
          type: "info",
          icon: <Info className="h-5 w-5 text-blue-500" />,
          action: "Learn more",
        },
      ])
      setIsLoading(false)
    }, 1800)

    return () => clearTimeout(timer)
  }, [])

  const getCardStyle = (type) => {
    switch (type) {
      case "positive":
        return "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
      case "warning":
        return "bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800"
      case "negative":
        return "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
      case "info":
        return "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
      default:
        return "bg-gray-50 dark:bg-gray-950 border-gray-200 dark:border-gray-800"
    }
  }

  return (
    <Card className="overflow-hidden border-0 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-b">
        <CardTitle className="text-lg">Transaction Insights</CardTitle>
        <CardDescription>Smart analysis of your financial activity</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="updates">Updates</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-0">
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className={`p-4 border rounded-lg flex items-start gap-3 ${getCardStyle(insight.type)}`}
                  >
                    <div className="mt-1">{insight.icon}</div>
                    <div>
                      <h4 className="font-medium">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                      <button className="text-sm font-medium text-primary mt-2 flex items-center gap-1">
                        {insight.action}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="alerts" className="mt-0">
            <div className="flex items-center justify-center h-40 border rounded-lg bg-muted/20">
              <p className="text-muted-foreground">No urgent alerts at this time</p>
            </div>
          </TabsContent>
          <TabsContent value="recommendations" className="mt-0">
            <div className="flex items-center justify-center h-40 border rounded-lg bg-muted/20">
              <p className="text-muted-foreground">Recommendations will appear here</p>
            </div>
          </TabsContent>
          <TabsContent value="updates" className="mt-0">
            <div className="flex items-center justify-center h-40 border rounded-lg bg-muted/20">
              <p className="text-muted-foreground">No recent updates</p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

