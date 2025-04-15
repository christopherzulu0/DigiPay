import type { Metadata } from "next"
import { PaymentsOverview } from "@/components/payments/payments-overview"

export const metadata: Metadata = {
  title: "Payments Management | Flowers&Saints Dashboard",
  description: "Comprehensive payment management system for tracking incoming and outgoing payments",
}

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Payments Management</h1>
        <p className="text-muted-foreground">
          Manage all payment gateways, incoming and outgoing payments with detailed filtering and reporting.
        </p>
      </div>
      <PaymentsOverview />
    </div>
  )
}

