export interface Member {
    id: number
    userId: number
    cooperativeId: number
    role: string
    status: string
    joinedDate: string
    isBanned: boolean
    bannedAt?: string
    bannedBy?: number
    user: {
      id: number
      firstName: string
      lastName: string
      email: string
      memberId: string
      nrcPassportNumber?: string
      residentialAddress?: string
      gender?: string
      dob?: string
      primaryContact?: string
      kyc?: {
        status: string
        verifiedDate?: string
        idType?: string
        employmentStatus?: string
        annualIncome?: number
      }
    }
    kycProgress: number
    kycStatus: string
  }
  
  