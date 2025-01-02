'use client'

import React, { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartTooltip } from '@/components/ui/chart'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Calendar, FileText, Percent } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Label, ResponsiveContainer, XAxis, YAxis } from 'recharts'



  
export default function Loans() {
    const [selectedLoan, setSelectedLoan] = useState(null)
    const [compareMode, setCompareMode] = useState(false)
    const [selectedLoansForComparison, setSelectedLoansForComparison] = useState([])
    const [mockLoans,setmockLoans]= useState([])

    //Fetch Loans
      //Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch('/api/loans')
        const data = await response.json()
        if (response.ok) {
          setmockLoans(data)
        }
        console.table("LOan Data:",data)
      } catch (error) {
        console.error('Error fetching loan applications:', error)
      }
    }

    fetchTransactions()
  }, [])


    const toggleLoanComparison = (loanId) => {
        setSelectedLoansForComparison(prev => 
          prev.includes(loanId) 
            ? prev.filter(id => id !== loanId)
            : [...prev, loanId]
        )
      }

  return (
   <>
   
   <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Active Loans</CardTitle>
            <CardDescription>Overview of your current loans</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Label htmlFor="compare-mode" className="text-sm">Compare Mode</Label>
            <Switch
              id="compare-mode"
              checked={compareMode}
              onCheckedChange={setCompareMode}
            />
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            {mockLoans.map((loan) => (
              <Collapsible
                key={loan.id}
                open={selectedLoan === loan.id}
                onOpenChange={() => setSelectedLoan(selectedLoan === loan.id ? null : loan.id)}
              >
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between p-4 border rounded-lg mb-4 cursor-pointer hover:bg-accent transition-colors">
                    <div className="flex items-center space-x-4">
                      {compareMode && (
                        <input
                          type="checkbox"
                          checked={selectedLoansForComparison.includes(loan.id)}
                          onChange={() => toggleLoanComparison(loan.id)}
                          className="mr-2"
                        />
                      )}
                      <div>
                        <h4 className="font-semibold">{loan.loanType}</h4>
                        <p className="text-sm text-muted-foreground">ZMW {loan.amount.toLocaleString()}</p>
                      </div>
                    </div>
                    <Badge variant={loan.status === 'Approved' ? 'default' : 'secondary'}>
                      {loan.status}
                    </Badge>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-4 pb-4 pt-0 space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                      <FileText className="h-4 w-4 mr-2" />
                      <span>Duration: {loan.duration} months</span>
                    </div>
                    <div className="flex items-center">
                      <Percent className="h-4 w-4 mr-2" />
                      <span>Interest Rate: {loan.percentage}%</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Next Payment: {loan.nextPayment}</span>
                    </div>
                  </div>
                  <Progress value={(1 - (loan.amount / 20000)) * 100} className="h-2" />
                  <p className="text-xs text-right text-muted-foreground">Repayment Progress</p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </ScrollArea>
          {compareMode && selectedLoansForComparison.length > 1 && (
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Loan Comparison</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockLoans.filter(loan => selectedLoansForComparison.includes(loan.id))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip />
                  <Bar dataKey="amount" fill="#3b82f6" name="Loan Amount" />
                  <Bar dataKey="percentage" fill="#22c55e" name="Interest Rate" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
   </>
  )
}
