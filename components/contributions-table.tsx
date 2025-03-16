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
import { formatCurrency } from "@/lib/utils"
import { format, parseISO, isValid } from 'date-fns'
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

interface Contribution {
  id: number
  amount: number
  status: "PENDING" | "APPROVED" | "REJECTED"
  type: "MONTHLY" | "ADDITIONAL"
  contributionDate: string
  approvedAt?: string
  paymentMethod: string
  user: {
    firstName: string
    lastName: string
    email: string
  }
  approvedBy?: {
    firstName: string
    lastName: string
  } | null
}

const formatDate = (dateString: string | undefined) => {
  if (!dateString) {
    console.log('Date string is undefined')
    return 'N/A'
  }
  try {
    console.log('Formatting date:', dateString) // Debug log
    const date = parseISO(dateString)
    if (!isValid(date)) {
      console.log('Invalid date:', dateString)
      return 'Invalid Date'
    }
    return format(date, 'MMM dd, yyyy')
  } catch (error) {
    console.error('Error formatting date:', error, dateString)
    return 'Invalid Date'
  }
}

const formatTime = (dateString: string | undefined) => {
  if (!dateString) {
    console.log('Time string is undefined')
    return 'N/A'
  }
  try {
    console.log('Formatting time:', dateString) // Debug log
    const date = parseISO(dateString)
    if (!isValid(date)) {
      console.log('Invalid time:', dateString)
      return 'Invalid Time'
    }
    return format(date, 'hh:mm a')
  } catch (error) {
    console.error('Error formatting time:', error, dateString)
    return 'Invalid Time'
  }
}

export function ContributionsTable() {
  const { data: contributions, isLoading } = useQuery<Contribution[]>({
    queryKey: ['contributions'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/contributions', {
        credentials: 'include'
      })
      if (!response.ok) {
        throw new Error('Failed to fetch contributions')
      }
      const data = await response.json()
      console.log('Raw contributions data:', data) // Debug log
      
      // Transform the data to ensure dates are in the correct format
      return data.map((contribution: any) => ({
        ...contribution,
        contributionDate: contribution.contributionDate || new Date().toISOString(),
      }))
    }
  })

  // if (isLoading) {
  //   return (
  //     <div className="flex justify-center items-center py-8">
  //       <Loader2 className="h-8 w-8 animate-spin" />
  //     </div>
  //   )
  // }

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
            <TableHead>Payment Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
         <Suspense fallback={<SkeletonLoader/>}>
         {contributions.map((contribution) => {
            console.log('Processing contribution:', contribution) // Debug log for each contribution
            return (
              <TableRow key={contribution.id}>
                <TableCell className="font-medium">
                  {contribution.user?.firstName} {contribution.user?.lastName}
                </TableCell>
                <TableCell>{formatCurrency(contribution.amount)}</TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {contribution.paymentMethod}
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
                  {formatDate(contribution.contributionDate)}
                </TableCell>
                <TableCell>
                  {formatTime(contribution.contributionDate)}
                </TableCell>
              </TableRow>
            )
          })}
         </Suspense>
        </TableBody>
      </Table>
    </div>
  )
} 