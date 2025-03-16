import { DateRange } from "react-day-picker"

export interface User {
  id: number
  memberId: string
  firstName: string
  lastName: string
  email: string
  role: string
}

export interface Contribution {
  id: number
  userId: number
  amount: number
  date: Date
  type: string
  status: string
  notes: string | null
  paymentMethod: string
  user: User
}

export interface ContributionFilter {
  type: string[]
  amountRange: [number, number]
  dateRange: DateRange | undefined
}

export interface ContributionStats {
  totalContributions: number
  totalAmount: number
  averageAmount: number
  typeDistribution: Record<string, number>
}

export interface ContributionHistoryResponse {
  contributions: Contribution[]
}

