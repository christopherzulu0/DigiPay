import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Calendar } from "lucide-react"
import { format } from "date-fns"
import type { KYC } from "../types/kyc"

interface KYCStatsProps {
  kycs: KYC[]
}

export function KYCStats({ kycs }: KYCStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Rejected KYCs</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{kycs.length}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Most Common Document</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {Object.entries(
              kycs.reduce((acc: Record<string, number>, kyc) => {
                acc[kyc.idType] = (acc[kyc.idType] || 0) + 1
                return acc
              }, {}),
            ).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A"}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg. Processing Time</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {Math.round(
              kycs.reduce(
                (acc, kyc) =>
                  acc + (new Date(kyc.rejectedDate || '').getTime() - new Date(kyc.createdAt).getTime()) / (1000 * 60 * 60 * 24),
                0,
              ) / kycs.length || 0,
            )}{" "}
            days
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Recent Rejections</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {
              kycs.filter((kyc) => {
                const oneWeekAgo = new Date()
                oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
                return new Date(kyc.rejectedDate || '') >= oneWeekAgo
              }).length
            }
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 