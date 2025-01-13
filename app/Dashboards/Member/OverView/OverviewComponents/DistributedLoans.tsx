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

const renderActiveShape = (props) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
  const RADIAN = Math.PI / 180
  const sin = Math.sin(-RADIAN * midAngle)
  const cos = Math.cos(-RADIAN * midAngle)
  const sx = cx + (outerRadius + 5) * cos
  const sy = cy + (outerRadius + 5) * sin
  const mx = cx + (outerRadius + 15) * cos
  const my = cy + (outerRadius + 15) * sin
  const ex = mx + (cos >= 0 ? 1 : -1) * 11
  const ey = my
  const textAnchor = cos >= 0 ? "start" : "end"

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} className="text-xs">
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
        innerRadius={outerRadius + 3}
        outerRadius={outerRadius + 5}
        fill={fill}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 6} y={ey} textAnchor={textAnchor} fill="#333" className="text-[12px]">{`ZMW ${value.toLocaleString()}`}</text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 6} y={ey} dy={10} textAnchor={textAnchor} fill="#999" className="text-[8px]">
        {`(${(percent * 100).toFixed(0)}%)`}
      </text>
    </g>
  )
}

export default function DistributedLoans() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [transactionsExpanded, setTransactionsExpanded] = useState(false);
  const [mockLoans, setMockLoans] = useState([]);
  const [mockTransactions, setMockTransactions] = useState([])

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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="w-full">
        <CardHeader className="p-4">
          <CardTitle className="text-base sm:text-lg">Loan Distribution</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Breakdown of your current loans</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <ChartContainer className="h-[180px] sm:h-[220px] md:h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  data={loanDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="60%"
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
          <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] sm:text-xs">
            {loanDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center">
                <div className="w-2 h-2 mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="truncate">{entry.name}: K{entry.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <Card className="w-full">
        <CardHeader className="p-4">
          <CardTitle className="text-base sm:text-lg">Recent Transactions</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Your latest financial activities</CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <ScrollArea className="h-[180px] sm:h-[220px] md:h-[250px]">
            {mockTransactions.slice(0, transactionsExpanded ? undefined : 5).map((transaction) => (
              <div key={transaction.id} className="mb-2 last:mb-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-primary/10">
                      {transaction.type === 'Repayment' ? (
                        <Wallet className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                      ) : (
                        <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium leading-none">{transaction.transactionType?.name || 'N/A'}</p>
                      <p className="text-[8px] sm:text-[10px] text-muted-foreground">{transaction.transactionDate ? format(new Date(transaction.transactionDate), 'dd MMM, yyyy') : 'N/A'}</p>
                    </div>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <p className="text-[10px] sm:text-xs font-medium cursor-help">K{transaction.amount ? Math.abs(transaction.amount).toFixed(2) : '0.00'}</p>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-[10px] sm:text-xs">Reference: {transaction.referenceNumber || 'N/A'}</p>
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
              className="w-full mt-2 text-[10px] sm:text-xs h-6 sm:h-8"
              onClick={() => setTransactionsExpanded(!transactionsExpanded)}
            >
              {transactionsExpanded ? (
                <>
                  Show Less
                  <ChevronUp className="ml-1 h-3 w-3" />
                </>
              ) : (
                <>
                  Show More
                  <ChevronDown className="ml-1 h-3 w-3" />
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

