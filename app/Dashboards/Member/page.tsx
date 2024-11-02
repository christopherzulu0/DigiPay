'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarIcon, CreditCard, DollarSign, HelpCircle, Home, PieChart, Plus, Settings, User } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

// Mock data
const mockUserData = {
  name: "John Doe",
  email: "john.doe@example.com",
  avatar: "/placeholder.svg?height=40&width=40",
}

const mockLoans = [
  { id: 1, type: "Personal Loan", amount: 5000, remainingBalance: 3500, nextPayment: "2024-03-15", status: "Active" },
  { id: 2, type: "Business Loan", amount: 10000, remainingBalance: 8000, nextPayment: "2024-03-20", status: "Active" },
]

const mockPaymentHistory = [
  { id: 1, date: "2024-02-15", amount: 500, status: "Paid" },
  { id: 2, date: "2024-01-15", amount: 500, status: "Paid" },
  { id: 3, date: "2023-12-15", amount: 500, status: "Paid" },
]

const mockNotifications = [
  { id: 1, message: "Your next payment is due in 3 days", type: "warning" },
  { id: 2, message: "New loan offer available", type: "info" },
]

export default function MemberDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white p-4 shadow-md">
        <div className="flex items-center space-x-4 mb-6">
          <Avatar>
            <AvatarImage src={mockUserData.avatar} alt={mockUserData.name} />
            <AvatarFallback>{mockUserData.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold">{mockUserData.name}</h2>
            <p className="text-sm text-gray-500">{mockUserData.email}</p>
          </div>
        </div>
        <nav>
          <Button variant="ghost" className="w-full justify-start mb-1" onClick={() => setActiveTab("overview")}>
            <Home className="mr-2 h-4 w-4" />
            Overview
          </Button>
          <Button variant="ghost" className="w-full justify-start mb-1" onClick={() => setActiveTab("loans")}>
            <CreditCard className="mr-2 h-4 w-4" />
            My Loans
          </Button>
          <Button variant="ghost" className="w-full justify-start mb-1" onClick={() => setActiveTab("payments")}>
            <DollarSign className="mr-2 h-4 w-4" />
            Payments
          </Button>
          <Button variant="ghost" className="w-full justify-start mb-1" onClick={() => setActiveTab("profile")}>
            <User className="mr-2 h-4 w-4" />
            Profile
          </Button>
          <Button variant="ghost" className="w-full justify-start mb-1">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
          <Button variant="ghost" className="w-full justify-start mb-1">
            <HelpCircle className="mr-2 h-4 w-4" />
            Help & Support
          </Button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Welcome back, {mockUserData.name}!</h1>

          {/* Notifications */}
          {mockNotifications.length > 0 && (
            <div className="mb-6">
              {mockNotifications.map((notification) => (
                <div key={notification.id} className={`p-4 mb-2 rounded-lg ${notification.type === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                  {notification.message}
                </div>
              ))}
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$11,500.00</div>
                <p className="text-xs text-muted-foreground">
                  +2.5% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$500.00</div>
                <p className="text-xs text-muted-foreground">
                  Due on March 15, 2024
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
                <PieChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">720</div>
                <p className="text-xs text-muted-foreground">
                  Good
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="loans">My Loans</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Loan Overview</h2>
              {mockLoans.map((loan) => (
                <Card key={loan.id}>
                  <CardHeader>
                    <CardTitle>{loan.type}</CardTitle>
                    <CardDescription>Loan ID: {loan.id}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between mb-2">
                      <span>Total Amount:</span>
                      <span className="font-semibold">${loan.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Remaining Balance:</span>
                      <span className="font-semibold">${loan.remainingBalance.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Next Payment Date:</span>
                      <span className="font-semibold">{loan.nextPayment}</span>
                    </div>
                    <div className="mt-4">
                      <Label>Repayment Progress</Label>
                      <Progress value={(loan.amount - loan.remainingBalance) / loan.amount * 100} className="mt-2" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" className="w-full">View Details</Button>
                  </CardFooter>
                </Card>
              ))}
            </TabsContent>
            <TabsContent value="loans" className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">My Loans</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Request New Loan
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Request a New Loan</DialogTitle>
                      <DialogDescription>
                        Fill out the form below to request a new loan. Our team will review your application and get back to you shortly.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="loan-amount" className="text-right">
                          Amount
                        </Label>
                        <Input
                          id="loan-amount"
                          defaultValue="5000"
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="loan-purpose" className="text-right">
                          Purpose
                        </Label>
                        <Input
                          id="loan-purpose"
                          defaultValue="Personal"
                          className="col-span-3"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Submit Request</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Loan ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Remaining Balance</TableHead>
                    <TableHead>Next Payment</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockLoans.map((loan) => (
                    <TableRow key={loan.id}>
                      <TableCell>{loan.id}</TableCell>
                      <TableCell>{loan.type}</TableCell>
                      <TableCell>${loan.amount.toFixed(2)}</TableCell>
                      <TableCell>${loan.remainingBalance.toFixed(2)}</TableCell>
                      <TableCell>{loan.nextPayment}</TableCell>
                      <TableCell>
                        <Badge variant={loan.status === 'Active' ? 'default' : 'secondary'}>
                          {loan.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="payments" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Payment History</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockPaymentHistory.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.date}</TableCell>
                      <TableCell>${payment.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={payment.status === 'Paid' ? 'success' : 'destructive'}>
                          {payment.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="profile" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4">Profile Information</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Personal Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Name
                      </Label>
                      <Input id="name" value={mockUserData.name} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="email" className="text-right">
                        Email
                      </Label>
                      <Input id="email" value={mockUserData.email} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="phone" className="text-right">
                        Phone
                      </Label>
                      <Input id="phone" value="+1 (555) 123-4567" className="col-span-3" />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Update Profile</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}