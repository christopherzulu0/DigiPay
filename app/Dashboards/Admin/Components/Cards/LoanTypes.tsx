import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ChevronDownIcon } from 'lucide-react'
import React from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

export default function LoanTypes() {
  return (
    <Card className="col-span-full lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Loan Types Distribution</CardTitle>
              <CardDescription>Breakdown of different loan types</CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  {loanTypeFilter} <ChevronDownIcon className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('All Types')}>All Types</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Personal')}>Personal</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Business')}>Business</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Education')}>Education</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setLoanTypeFilter('Home')}>Home</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
        
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={filteredLoanTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={CustomPieChartLabel}
                  >
                    {filteredLoanTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            
          </CardContent>
        </Card>
  )
}
