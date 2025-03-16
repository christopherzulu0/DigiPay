import type { DateRange } from "react-day-picker"

export interface Member {
  id: number
  memberId: string
  firstName: string
  lastName: string
  email: string
  role: string
}

export interface Payment {
  id: number
  userId: number
  amount: number
  date: Date
  type: string
  status: string
  description: string | null
  paymentMethod: string
  user: Member
}

export interface PaymentFilter {
  memberId?: string
  type?: string
  status?: string
  dateRange?: DateRange
  amountRange?: [number, number]
}

export interface PaymentResponse {
  contributions: Payment[]
}

