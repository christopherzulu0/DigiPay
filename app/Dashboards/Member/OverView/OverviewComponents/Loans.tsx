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
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'

export default function Loans() {
  const [selectedLoan, setSelectedLoan] = useState(null)
  const [compareMode, setCompareMode] = useState(false)
  const [selectedLoansForComparison, setSelectedLoansForComparison] = useState([])
  const [mockLoans, setMockLoans] = useState([])

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await fetch('/api/loans')
        const data = await response.json()
        if (response.ok) {
          setMockLoans(data)
        }
      } catch (error) {
        console.error('Error fetching loans:', error)
      }
    }

    fetchLoans()
  }, [])

  const toggleLoanComparison = (loanId) => {
    setSelectedLoansForComparison(prev => 
      prev.includes(loanId) 
        ? prev.filter(id => id !== loanId)
        : [...prev, loanId]
    )
  }

  return (
    <Card className="w-full mt-6">
      <CardHeader className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-2 md:space-y-0">
          <div>
            <CardTitle className="text-lg md:text-xl">Active Loans</CardTitle>
            <CardDescription className="text-sm md:text-base">Overview of your current loans</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <label htmlFor="compare-mode" className="text-xs md:text-sm">Compare Mode</label>
            <Switch
              id="compare-mode"
              checked={compareMode}
              onCheckedChange={setCompareMode}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 md:p-6">
        <ScrollArea className="h-[300px] md:h-[400px]">
          {mockLoans.map((loan) => (
            <Collapsible
              key={loan.id}
              open={selectedLoan === loan.id}
              onOpenChange={() => setSelectedLoan(selectedLoan === loan.id ? null : loan.id)}
            >
              <CollapsibleTrigger asChild>
                <div className="flex items-center justify-between p-3 md:p-4 border rounded-lg mb-3 cursor-pointer hover:bg-accent transition-colors">
                  <div className="flex items-center space-x-2 md:space-x-3">
                    {compareMode && (
                      <input
                        type="checkbox"
                        checked={selectedLoansForComparison.includes(loan.id)}
                        onChange={() => toggleLoanComparison(loan.id)}
                        className="mr-2 h-4 w-4"
                      />
                    )}
                    <div>
                      <h4 className="text-sm md:text-base font-semibold">{loan.loanType}</h4>
                      <p className="text-xs md:text-sm text-muted-foreground">ZMW {loan.amount.toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant={loan.status === 'Approved' ? 'default' : 'secondary'} className="text-xs md:text-sm">
                    {loan.status}
                  </Badge>
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="px-3 md:px-4 pb-3 md:pb-4 pt-0 space-y-2 md:space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 text-xs md:text-sm">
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
                <Progress value={(1 - (loan.amount / 20000)) * 100} className="h-2 md:h-3" />
                <p className="text-xs text-right text-muted-foreground">Repayment Progress</p>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </ScrollArea>
        {compareMode && selectedLoansForComparison.length > 1 && (
          <div className="mt-4 md:mt-6">
            <h4 className="text-sm md:text-base font-semibold mb-2 md:mb-3">Loan Comparison</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mockLoans.filter(loan => selectedLoansForComparison.includes(loan.id))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="loanType" tick={{fontSize: 10}} />
                <YAxis tick={{fontSize: 10}} />
                <ChartTooltip />
                <Bar dataKey="amount" fill="#3b82f6" name="Loan Amount" />
                <Bar dataKey="percentage" fill="#22c55e" name="Interest Rate" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

