'use client'

import { useQuery } from "@tanstack/react-query"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface Contribution {
  id: number
  amount: number
  status: "PENDING" | "APPROVED" | "REJECTED"
  type: "MONTHLY" | "ADDITIONAL"
  createdAt: string
  approvedAt?: string
  user: {
    firstName: string
    lastName: string
    email: string
  }
  approvedBy?: {
    firstName: string
    lastName: string
  }
}

function ContributionsTableSkeleton() {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Approved By</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function ContributionsTable() {
  const { data: contributions, isLoading } = useQuery<Contribution[]>({
    queryKey: ['contributions'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/contributions', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (!response.ok) {
        throw new Error('Failed to fetch contributions')
      }
      return response.json()
    }
  })

  if (isLoading) {
    return <ContributionsTableSkeleton />
  }

  if (!contributions?.length) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No contributions found</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Approved By</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contributions.map((contribution) => (
            <TableRow key={contribution.id}>
              <TableCell className="font-medium">
                {contribution.user.firstName} {contribution.user.lastName}
              </TableCell>
              <TableCell>
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD'
                }).format(contribution.amount)}
              </TableCell>
              <TableCell>
                <Badge variant={contribution.type === "MONTHLY" ? "default" : "secondary"}>
                  {contribution.type}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge 
                  variant={
                    contribution.status === "APPROVED" 
                      ? "success" 
                      : contribution.status === "PENDING" 
                        ? "default"
                        : "destructive"
                  }
                >
                  {contribution.status}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(contribution.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                {contribution.approvedBy 
                  ? `${contribution.approvedBy.firstName} ${contribution.approvedBy.lastName}`
                  : "-"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
} 