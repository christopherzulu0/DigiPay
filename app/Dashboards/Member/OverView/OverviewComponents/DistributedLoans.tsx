'use client'
import React, { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ChevronDown, ChevronUp, CreditCard, Wallet } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from 'recharts'
import { format } from 'date-fns'


const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#ef4444']




  const mockTransactions = [
    { id: 1, amount: 500, transactionDate: "2024-02-15", referenceNumber: "TRX001", type: "Repayment" },
    { id: 2, amount: 750, transactionDate: "2024-01-20", referenceNumber: "TRX002", type: "Disbursement" },
    { id: 3, amount: 500, transactionDate: "2023-12-15", referenceNumber: "TRX003", type: "Repayment" },
  ]
  

  const renderActiveShape = (props) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
    const RADIAN = Math.PI / 180
    const sin = Math.sin(-RADIAN * midAngle)
    const cos = Math.cos(-RADIAN * midAngle)
    const sx = cx + (outerRadius + 10) * cos
    const sy = cy + (outerRadius + 10) * sin
    const mx = cx + (outerRadius + 30) * cos
    const my = cy + (outerRadius + 30) * sin
    const ex = mx + (cos >= 0 ? 1 : -1) * 22
    const ey = my
    const textAnchor = cos >= 0 ? "start" : "end"

    return (
      <g>
        <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
          {payload.name}
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 6}
          outerRadius={outerRadius + 10}
          fill={fill}
        />
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
        <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333" className='text-xs'>{`ZMW ${value.toLocaleString()}`}</text>
        <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#999">
          {`(${(percent * 100).toFixed(2)}%)`}
        </text>
      </g>
    )
  }


export default function DistributedLoans() {
    const [activeIndex, setActiveIndex] = useState(0)
    const [transactionsExpanded, setTransactionsExpanded] = useState(false);
    const [mockLoans,setMockLoans]=useState([]);
    const [mockTransactions,setMockTransactions] = useState([])

      // Fetch available loans
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await fetch('/api/loans/types')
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

  //Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch('/api/account-transactions')
        const data = await response.json()
        if (response.ok) {
          setMockTransactions(data)
        }
      } catch (error) {
        console.error('Error fetching transactions:', error)
      }
    }

    fetchTransactions()
  }, [])


    const onPieEnter = (_, index) => {
        setActiveIndex(index)
      }
    

    
    
      const loanDistribution = mockLoans.map(loan => ({
        name: loan.name,
        value: loan.amount
      }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <Card>
      <CardHeader>
        <CardTitle>Loan Distribution</CardTitle>
        <CardDescription>Breakdown of your current loans</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={loanDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                onMouseEnter={onPieEnter}
              >
                {loanDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <ChartTooltip content={<ChartTooltipContent />} />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {loanDistribution.map((entry, index) => (
            <div key={entry.name} className="flex items-center">
              <div className="w-3 h-3 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
              <span className="text-sm">{entry.name}: K{entry.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
    
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
        <CardDescription>Your latest financial activities</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {mockTransactions.slice(0, transactionsExpanded ? undefined : 5).map((transaction) => (
            <div key={transaction.id} className="mb-4 last:mb-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                    {transaction.type === 'Repayment' ? (
                      <Wallet className="h-4 w-4 text-primary" />
                    ) : (
                      <CreditCard className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-none">{transaction.transactionType?.name || 'N/A'}</p>
                    <p className="text-sm text-muted-foreground"> {transaction.transactionDate ? format(new Date(transaction.transactionDate), 'dd MMM, yyyy') : 'N/A'}</p>
                  </div>
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="text-sm font-medium cursor-help">K{transaction.amount ? Math.abs(transaction.amount).toFixed(2) : '0.00'}</p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Reference: {transaction.referenceNumber || 'N/A'}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Separator className="my-2" />
            </div>
          ))}
        </ScrollArea>
        {mockTransactions.length > 5 && (
          <Button
            variant="ghost"
            className="w-full mt-4"
            onClick={() => setTransactionsExpanded(!transactionsExpanded)}
          >
            {transactionsExpanded ? (
              <>
                Show Less
                <ChevronUp className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Show More
                <ChevronDown className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  </div>
  )
}
