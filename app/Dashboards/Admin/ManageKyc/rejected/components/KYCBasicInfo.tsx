import { Label } from "@/components/ui/label"
import type { KYC } from "../types/kyc"

interface KYCBasicInfoProps {
  kyc: KYC
}

export function KYCBasicInfo({ kyc }: KYCBasicInfoProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Member Name</Label>
        <div className="font-medium">
          {kyc.user.firstName} {kyc.user.lastName}
        </div>
      </div>
      <div className="space-y-2">
        <Label>Member ID</Label>
        <div className="font-medium">{kyc.user.memberId}</div>
      </div>
      <div className="space-y-2">
        <Label>Email</Label>
        <div className="font-medium">{kyc.user.email}</div>
      </div>
      <div className="space-y-2">
        <Label>ID Type</Label>
        <div className="font-medium">{kyc.idType}</div>
      </div>
      <div className="space-y-2">
        <Label>ID Number</Label>
        <div className="font-medium">{kyc.idNumber}</div>
      </div>
      <div className="space-y-2">
        <Label>Employment Status</Label>
        <div className="font-medium">{kyc.employmentStatus}</div>
      </div>
      {kyc.employerName && (
        <div className="space-y-2">
          <Label>Employer Name</Label>
          <div className="font-medium">{kyc.employerName}</div>
        </div>
      )}
      {kyc.employmentDuration && (
        <div className="space-y-2">
          <Label>Employment Duration</Label>
          <div className="font-medium">{kyc.employmentDuration}</div>
        </div>
      )}
      <div className="space-y-2">
        <Label>Annual Income</Label>
        <div className="font-medium">ZMK {kyc.annualIncome.toLocaleString()}</div>
      </div>
    </div>
  )
} 