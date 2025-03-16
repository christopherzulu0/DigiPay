import { Label } from "@/components/ui/label"
import { format } from "date-fns"
import type { KYC } from "../types/kyc"

interface KYCDatesProps {
  kyc: KYC
}

export function KYCDates({ kyc }: KYCDatesProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Created At</Label>
        <div className="font-medium">
          {format(new Date(kyc.createdAt), "PPpp")}
        </div>
      </div>
      <div className="space-y-2">
        <Label>Updated At</Label>
        <div className="font-medium">
          {format(new Date(kyc.updatedAt), "PPpp")}
        </div>
      </div>
      {kyc.verifiedDate && (
        <div className="space-y-2">
          <Label>Verified At</Label>
          <div className="font-medium">
            {format(new Date(kyc.verifiedDate), "PPpp")}
          </div>
        </div>
      )}
      {kyc.rejectedDate && (
        <div className="space-y-2">
          <Label>Rejected At</Label>
          <div className="font-medium">
            {format(new Date(kyc.rejectedDate), "PPpp")}
          </div>
        </div>
      )}
    </div>
  )
} 