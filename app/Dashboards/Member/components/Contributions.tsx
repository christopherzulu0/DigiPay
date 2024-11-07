'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import { CalendarIcon, PlusCircle, BarChart, Bell, FileText, Tag } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock data for demonstration
const contributionHistory = [
  { id: 1, date: '2023-11-01', amount: 100, method: 'Bank Transfer', status: 'Approved', category: 'Monthly Dues' },
  { id: 2, date: '2023-10-01', amount: 100, method: 'Mobile Money', status: 'Approved', category: 'Monthly Dues' },
  { id: 3, date: '2023-09-01', amount: 100, method: 'Cash', status: 'Approved', category: 'Special Project' },
]

export default function ContributionsSectio() {
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [category, setCategory] = useState('')
  const [reminderEnabled, setReminderEnabled] = useState(false)
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Contribution submitted:', { amount, paymentMethod, category })
    toast({
      title: "Contribution Submitted",
      description: `Your ${category} contribution of $${amount} via ${paymentMethod} has been submitted for approval.`,
    })
    setAmount('')
    setPaymentMethod('')
    setCategory('')
  }

  const totalContributions = contributionHistory.reduce((sum, contribution) => sum + contribution.amount, 0)
  const goalAmount = 1000
  const progressPercentage = (totalContributions / goalAmount) * 100

  return (
    <TabsContent value="contributions" className="space-y-4">
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Make a Contribution</CardTitle>
          <CardDescription>Submit a new contribution to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  placeholder="Enter amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                  <SelectTrigger id="paymentMethod">
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bankTransfer">Bank Transfer</SelectItem>
                    <SelectItem value="mobileMoney">Mobile Money</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Contribution Category</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthlyDues">Monthly Dues</SelectItem>
                  <SelectItem value="specialProject">Special Project</SelectItem>
                  <SelectItem value="emergencyFund">Emergency Fund</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </form>
        </CardContent>
        <CardFooter>
          <Button type="submit" onClick={handleSubmit}>Submit Contribution</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contribution Goal</CardTitle>
          <CardDescription>Track your progress towards your annual contribution goal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress: ${totalContributions} / ${goalAmount}</span>
              <span>{progressPercentage.toFixed(0)}%</span>
            </div>
            <Progress value={progressPercentage} className="w-full" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contribution Analytics</CardTitle>
          <CardDescription>Visualize your contribution patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="monthly">
            <TabsList>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="category">By Category</TabsTrigger>
            </TabsList>
            <TabsContent value="monthly">
              <div className="h-[200px] flex items-end justify-between">
                {[50, 80, 60, 100, 70, 90].map((height, index) => (
                  <div key={index} className="bg-primary w-12" style={{ height: `${height}%` }}></div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
              </div>
            </TabsContent>
            <TabsContent value="category">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span>Monthly Dues</span>
                  <Progress value={70} className="w-1/2" />
                  <span>70%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Special Project</span>
                  <Progress value={20} className="w-1/2" />
                  <span>20%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Emergency Fund</span>
                  <Progress value={10} className="w-1/2" />
                  <span>10%</span>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contribution History</CardTitle>
          <CardDescription>View your past contributions and their status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contributionHistory.map((contribution) => (
                <TableRow key={contribution.id}>
                  <TableCell>{contribution.date}</TableCell>
                  <TableCell>${contribution.amount.toFixed(2)}</TableCell>
                  <TableCell>{contribution.method}</TableCell>
                  <TableCell>{contribution.category}</TableCell>
                  <TableCell>{contribution.status}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => console.log(`Generate receipt for contribution ${contribution.id}`)}>
                      <FileText className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="justify-between">
          <div>Total Contributions: <strong>${totalContributions.toFixed(2)}</strong></div>
          <Button variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Load More
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contribution Reminders</CardTitle>
          <CardDescription>Set up automated reminders for your contributions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch
              id="reminder-mode"
              checked={reminderEnabled}
              onCheckedChange={setReminderEnabled}
            />
            <Label htmlFor="reminder-mode">Enable monthly contribution reminders</Label>
          </div>
        </CardContent>
      </Card>
    </div>
    </TabsContent>
  )
}