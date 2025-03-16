import type { DateRange } from "react-day-picker"

export type LoanStatus = "APPROVED" | "PAID" | "OVERDUE" | "PENDING" | "ACTIVE"

export interface Loan {
  id: number
  categoryId: number
  name: string
  amount: number
  duration: number
  percentage: number
  description?: string
}

export interface LoanApplication {
  id: number
  userId: number
  loanId: number
  loanType: string
  amount: number
  duration: number
  purpose: string
  status: LoanStatus
  applicationDate: Date
  approvedById?: number
  approvedAt?: Date
  notes?: string
  creditRatingId?: number
  amountPaid: number
  remainingBalance: number
  lastPaymentDate?: Date
  nextPaymentDue?: Date
  paymentSchedule: PaymentSchedule[]
}

export interface User {
  id: number
  memberId: string
  firstName: string
  lastName: string
  email: string
}

export interface ActiveLoan extends LoanApplication {
  loan: Loan
  user: User
}

export interface PaymentSchedule {
  dueDate: Date
  amount: number
  status: "PAID" | "PENDING" | "OVERDUE"
}

export interface LoanFilter {
  status: LoanStatus[]
  loanType: string[]
  amountRange: [number, number]
  dateRange: DateRange | undefined
}

export interface LoanHistoryEntry extends LoanApplication {
  loan: Loan
}

export interface UserLoanHistory {
  user: User
  loans: LoanHistoryEntry[]
}

export interface LoanHistoryStats {
  totalLoans: number
  totalAmount: number
  averageAmount: number
  statusDistribution: Record<LoanStatus, number>
}

export interface LoanHistoryResponse {
  user: User
  loans: Array<LoanHistoryEntry>
}

