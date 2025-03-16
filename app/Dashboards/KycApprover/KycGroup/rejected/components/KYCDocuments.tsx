import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ExternalLink } from "lucide-react"
import type { KYC } from "../types/kyc"

interface KYCDocumentsProps {
  kyc: KYC
}

export function KYCDocuments({ kyc }: KYCDocumentsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>ID Document</Label>
        <Button variant="outline" size="sm" className="w-full" asChild>
          <a href={kyc.idImage} target="_blank" rel="noopener noreferrer">
            View ID Document <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </Button>
      </div>
      {kyc.payslips && (
        <div className="space-y-2">
          <Label>Payslips</Label>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a href={kyc.payslips} target="_blank" rel="noopener noreferrer">
              View Payslips <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      )}
      {kyc.bankStatements && (
        <div className="space-y-2">
          <Label>Bank Statements</Label>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a href={kyc.bankStatements} target="_blank" rel="noopener noreferrer">
              View Bank Statements <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      )}
      {kyc.additionalIncomeSources && (
        <div className="space-y-2">
          <Label>Additional Income Sources</Label>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a href={kyc.additionalIncomeSources} target="_blank" rel="noopener noreferrer">
              View Additional Income Sources <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      )}
    </div>
  )
} 