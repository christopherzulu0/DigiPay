import type { DateRange } from "react-day-picker"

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
  status: string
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
  status: string[]
  loanType: string[]
  amountRange: [number, number]
  dateRange: DateRange
}

