import { PersonalFinancialDashboard } from "@/components/personal-financial-dashboard"
import { LoanApplicationProcess } from "@/components/loan-application-process"
import { ContributionTracker } from "@/components/contribution-tracker"
import { PeerLendingMarketplace } from "@/components/peer-lending-marketplace"
import { DocumentUploadCenter } from "@/components/document-upload-center"

export default function MemberDashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Member Dashboard</h1>

      <PersonalFinancialDashboard />

      <div className="grid gap-6 md:grid-cols-2">
        <LoanApplicationProcess />
        <ContributionTracker />
      </div>

      <PeerLendingMarketplace />

      <DocumentUploadCenter />
    </div>
  )
}

