"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Loan } from "./columns"

export function LoanDetailsDialog({ loan }: { loan: Loan }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>View Details</DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Loan Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="font-bold">User:</span>
            <span className="col-span-3">
              {loan.user.firstName} {loan.user.lastName}
            </span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="font-bold">Loan Type:</span>
            <span className="col-span-3">{loan.loan.name}</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="font-bold">Amount:</span>
            <span className="col-span-3">ZMW {loan.amount.toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="font-bold">Remaining:</span>
            <span className="col-span-3">ZMW {loan.remainingBalance.toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <span className="font-bold">Last Payment:</span>
            <span className="col-span-3">{loan.lastPaymentDate?.toLocaleDateString() || "N/A"}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

