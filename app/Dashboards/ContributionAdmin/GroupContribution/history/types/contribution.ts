// Define DateRange type locally instead of importing it
type DateRange = {
  from: Date
  to: Date
}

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
  notes: string | null
  status: string
  paymentMethod: string
  category: string | null
  user: User
  accountTransaction: {
    referenceNumber: string
  }
  approvedBy?: {
    firstName: string
    lastName: string
  }
  allocations: {
    id: number
    month: string
    amount: number
  }[]
  remainingAmount?: number
}

export interface ContributionFilter {
  type: string[]
  amountRange: [number, number]
  dateRange: DateRange | undefined
  memberId: string
}

export interface ContributionStats {
  totalContributions: number
  totalAmount: number
  averageAmount: number
  typeDistribution: Record<string, number>
  amountByCategory: Record<string, number>
}

export interface ContributionHistoryResponse {
  contributions: Contribution[]
}

