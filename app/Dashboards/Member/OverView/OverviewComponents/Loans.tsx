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
    <Card className="w-full mt-4 sm:mt-6 overflow-hidden">
      <CardHeader className="p-3 sm:p-4 md:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base sm:text-lg md:text-xl truncate">Active Loans</CardTitle>
            <CardDescription className="text-xs sm:text-sm md:text-base">Overview of your current loans</CardDescription>
          </div>
          <div className="flex items-center space-x-2 flex-shrink-0">
            <label htmlFor="compare-mode" className="text-xs sm:text-sm whitespace-nowrap">Compare Mode</label>
            <Switch
              id="compare-mode"
              checked={compareMode}
              onCheckedChange={setCompareMode}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-4 md:p-6">
        <ScrollArea className="h-[250px] sm:h-[300px] md:h-[400px] w-full">
          <div className="pr-4">
            {mockLoans.map((loan) => (
              <Collapsible
                key={loan.id}
                open={selectedLoan === loan.id}
                onOpenChange={() => setSelectedLoan(selectedLoan === loan.id ? null : loan.id)}
              >
                <CollapsibleTrigger asChild>
                  <div className="flex items-center justify-between p-2 sm:p-3 md:p-4 border rounded-lg mb-2 sm:mb-3 cursor-pointer hover:bg-accent transition-colors overflow-hidden">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                      {compareMode && (
                        <input
                          type="checkbox"
                          checked={selectedLoansForComparison.includes(loan.id)}
                          onChange={() => toggleLoanComparison(loan.id)}
                          className="mr-2 h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs sm:text-sm md:text-base font-semibold truncate">{loan.loanType}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground truncate">ZMW {loan.amount.toLocaleString()}</p>
                      </div>
                    </div>
                    <Badge variant={loan.status === 'Approved' ? 'default' : 'secondary'} className="text-xs sm:text-sm ml-2 flex-shrink-0">
                      {loan.status}
                    </Badge>
                  </div>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-2 sm:px-3 md:px-4 pb-2 sm:pb-3 md:pb-4 pt-0 space-y-2 sm:space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm">
                    <div className="flex items-center min-w-0">
                      <FileText className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">Duration: {loan.duration} months</span>
                    </div>
                    <div className="flex items-center min-w-0">
                      <Percent className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">Interest Rate: {loan.percentage}%</span>
                    </div>
                    <div className="flex items-center min-w-0">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">Next Payment: {loan.nextPayment}</span>
                    </div>
                  </div>
                  <Progress value={(1 - (loan.amount / 20000)) * 100} className="h-1.5 sm:h-2 md:h-3" />
                  <p className="text-xs sm:text-sm text-right text-muted-foreground truncate">Repayment Progress</p>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </ScrollArea>
        {compareMode && selectedLoansForComparison.length > 1 && (
          <div className="mt-4 sm:mt-6 overflow-hidden">
            <h4 className="text-xs sm:text-sm md:text-base font-semibold mb-2 sm:mb-3 truncate">Loan Comparison</h4>
            <div className="w-full overflow-hidden">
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
          </div>
        )}
      </CardContent>
    </Card>
  )
}

