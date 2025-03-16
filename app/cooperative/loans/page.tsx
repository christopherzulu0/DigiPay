import type { Metadata } from "next"
import { LoansOverview } from "@/components/loans-overview"
import { LoansTable } from "@/components/loans-table"
import { CreateLoanTypeDialog } from "@/components/create-loan-type-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { Suspense } from "react"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

export const metadata: Metadata = {
  title: "Loans | Cooperative Loan Group Dashboard",
  description: "Manage loans and loan types in your cooperative loan group",
}

export default function LoansPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Loans</h1>
        <CreateLoanTypeDialog>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Loan Type
          </Button>
        </CreateLoanTypeDialog>
      </div>
      <Suspense fallback={<SkeletonLoader/>}>
      <LoansOverview />
      </Suspense>

      <Suspense fallback={<SkeletonLoader/>}>
      <LoansTable />
      </Suspense>
      
    </div>
  )
}

