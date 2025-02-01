import type { DateRange } from "react-day-picker"

export interface Member {
  id: number
  memberId: string
  firstName: string
  lastName: string
  email: string
}

export interface KYC {
  id: number
  userId: number
  status: string
  idType: string
  idNumber: string
  idImage: string
  employmentStatus: string
  employerName?: string
  employmentDuration?: string
  annualIncome: number
  payslips: string[]
  bankStatements: string[]
  additionalIncomeSources?: any
  verifiedDate?: Date
  rejectedDate?: Date
  createdAt: Date
  updatedAt: Date
  user: Member
}

export interface KYCFilter {
  memberId?: string
  documentType?: string
  dateRange?: DateRange
  reason?: string
}

export type QuickAction = "view" | "resubmit" | "delete"

