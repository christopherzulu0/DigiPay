import React from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

interface LoanDetailsProps {
  loan: {
    id: string
    type: string
    amount: number
    interestRate: number
    term: number
    startDate: string
    status: string
    payments: {
      date: string
      amount: number
      status: string
    }[]
  }
}

export function LoanDetails({ loan }: LoanDetailsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Loan Details - {loan.type}</CardTitle>
          <CardDescription>Detailed information about the selected loan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm font-medium">Loan Amount</p>
              <p className="text-2xl font-bold">K{loan.amount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Interest Rate</p>
              <p className="text-2xl font-bold">{loan.interestRate}%</p>
            </div>
            <div>
              <p className="text-sm font-medium">Term</p>
              <p className="text-2xl font-bold">{loan.term} months</p>
            </div>
            <div>
              <p className="text-sm font-medium">Status</p>
              <Badge variant={loan.status === 'Active' ? 'default' : 'secondary'} className="mt-1">
                {loan.status}
              </Badge>
            </div>
          </div>
          <div className="mt-6">
            <h4 className="text-sm font-medium mb-2">Payment Schedule</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loan.payments.map((payment, index) => (
                  <TableRow key={index}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell>K{payment.amount.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={payment.status === 'Paid' ? 'default' : 'secondary'}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-6 flex justify-end">
            <Button>Download Loan Agreement</Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

