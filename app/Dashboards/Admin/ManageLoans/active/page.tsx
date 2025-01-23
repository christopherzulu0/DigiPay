import { Suspense } from "react"
import { prisma } from "@/lib/prisma"
import { ActiveLoansDataTable } from "./data-table"
import { columns } from "./columns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "../../SideBar/components/app-sidebar"

export default async function ActiveLoans() {
  const activeLoans = await prisma.loanApplication.findMany({
    where: { status: "APPROVED" },
    include: { user: true, loan: true },
  })

  const totalActiveAmount = activeLoans.reduce((sum, loan) => sum + loan.remainingBalance, 0)

  return (
   
    <SidebarProvider>
    <AppSidebar />
    <SidebarInset>

   
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Active Loans</h1>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Active Loan Amount</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">ZMW {totalActiveAmount.toFixed(2)}</div>
        </CardContent>
      </Card>

      <Suspense fallback={<TableSkeleton />}>
        <ActiveLoansDataTable columns={columns} data={activeLoans} />
      </Suspense>
    </div>
    </SidebarInset>
    </SidebarProvider>
  )
}

function TableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-[250px]" />
        <Skeleton className="h-8 w-[200px]" />
      </div>
      <div className="border rounded-md">
        <Skeleton className="h-10 w-full" />
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  )
}

