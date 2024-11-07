'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CreditCard, Users, FileText, TrendingUp, PlusCircle, AlertCircle, Bell, Settings, LogOut, ChevronDown } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

const mockUserData = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  nrcPassportNumber: "123456789",
  residentialAddress: "123 Main St, Anytown, USA",
  gender: "Male",
  dob: "1990-01-01",
  primaryContact: "+1 (555) 123-4567",
  email: "john.doe@example.com",
  joinedDate: "2023-01-01",
  status: "Active",
  role: "Member",
  avatar: "/placeholder.svg?height=128&width=128",
  kyc: { status: "Verified", verifiedDate: "2023-02-15" },
  dependents: [
    { firstName: "Jane", lastName: "Doe", relationship: "Spouse" },
    { firstName: "Jimmy", lastName: "Doe", relationship: "Child" }
  ],
  accounts: {
    mobileMoney: [{ network: "MTN", accountNumber: "0123456789", balance: 500 }],
    bank: [{ bankName: "First National Bank", accountNumber: "1234567890", balance: 2500 }]
  },
  loanApplications: [
    { loanName: "Personal Loan", amountRequested: 5000, status: "Approved", amountApproved: 4500, repaid: 2000, dueDate: "2023-12-31" },
    { loanName: "Business Loan", amountRequested: 10000, status: "Pending" }
  ],
  creditRating: { ratingLevel: "Good", score: 720, lastUpdated: "2023-05-01" },
  recentTransactions: [
    { date: "2023-06-01", description: "Loan Repayment", amount: -500 },
    { date: "2023-05-28", description: "Salary Deposit", amount: 3000 },
    { date: "2023-05-25", description: "Utility Bill", amount: -150 }
  ],
  notifications: [
    { id: 1, message: "Your loan application has been approved", read: false },
    { id: 2, message: "Upcoming loan payment due in 3 days", read: false },
    { id: 3, message: "New product announcement: Savings Account with 5% interest", read: true }
  ]
}

const creditScoreData = [
  { month: 'Jan', score: 680 },
  { month: 'Feb', score: 690 },
  { month: 'Mar', score: 700 },
  { month: 'Apr', score: 710 },
  { month: 'May', score: 720 },
]

const balanceHistoryData = [
  { date: '2023-01-01', balance: 1000 },
  { date: '2023-02-01', balance: 1500 },
  { date: '2023-03-01', balance: 1300 },
  { date: '2023-04-01', balance: 2000 },
  { date: '2023-05-01', balance: 2500 },
  { date: '2023-06-01', balance: 3000 },
]

export default function ProfileDashboard() {
  const [isEditing, setIsEditing] = useState(false)
  const [isAddingDependent, setIsAddingDependent] = useState(false)
  const [newDependent, setNewDependent] = useState({ firstName: '', lastName: '', relationship: '' })
  const [date, setDate] = useState<Date>()

  const totalBalance = mockUserData.accounts.mobileMoney.reduce((sum, account) => sum + account.balance, 0) +
    mockUserData.accounts.bank.reduce((sum, account) => sum + account.balance, 0)

  const totalLoanAmount = mockUserData.loanApplications
    .filter(loan => loan.status === "Approved")
    .reduce((sum, loan) => sum + loan.amountApproved, 0)

  const totalRepaidAmount = mockUserData.loanApplications
    .filter(loan => loan.status === "Approved")
    .reduce((sum, loan) => sum + (loan.repaid || 0), 0)

  const repaymentProgress = (totalRepaidAmount / totalLoanAmount) * 100

  const unreadNotifications = mockUserData.notifications.filter(n => !n.read).length

  return (
    <TabsContent value="profile" className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Your Profile</h2>
        <div className="flex items-center space-x-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="relative">
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-600" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="grid gap-4">
                <h4 className="font-medium leading-none">Notifications</h4>
                {mockUserData.notifications.map((notification) => (
                  <div key={notification.id} className="flex items-start gap-4">
                    <Bell className="mt-1 h-4 w-4" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">{notification.message}</p>
                      {!notification.read && <Badge>New</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={mockUserData.avatar} alt={`${mockUserData.firstName} ${mockUserData.lastName}`} />
                  <AvatarFallback>{mockUserData.firstName[0]}{mockUserData.lastName[0]}</AvatarFallback>
                </Avatar>
                <span>{mockUserData.firstName} {mockUserData.lastName}</span>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Across all accounts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Loan Repayment</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRepaidAmount.toFixed(2)} / ${totalLoanAmount.toFixed(2)}</div>
            <Progress value={repaymentProgress} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockUserData.creditRating.score}</div>
            <p className="text-xs text-muted-foreground">{mockUserData.creditRating.ratingLevel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Payment Due</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockUserData.loanApplications.find(loan => loan.status === "Approved")?.dueDate || "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">For active loans</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Credit Score History</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={creditScoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[600, 850]} />
                <Tooltip />
                <Bar dataKey="score" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Balance History</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={balanceHistoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="balance" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUserData.recentTransactions.map((transaction, index) => (
                <TableRow key={index}>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className={transaction.amount > 0 ? "text-green-600" : "text-red-600"}>
                    ${Math.abs(transaction.amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">Profile Information</CardTitle>
            <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" defaultValue={mockUserData.firstName} readOnly={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" defaultValue={mockUserData.lastName} readOnly={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue={mockUserData.email} readOnly={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryContact">Phone</Label>
              <Input id="primaryContact" defaultValue={mockUserData.primaryContact} readOnly={!isEditing} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" defaultValue={mockUserData.residentialAddress} readOnly={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob">Date of Birth</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          {isEditing && <Button>Save Changes</Button>}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Users className="mr-2" />
              Dependents
            </span>
            <Dialog open={isAddingDependent} onOpenChange={setIsAddingDependent}>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon">
                  <PlusCircle className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Dependent</DialogTitle>
                  <DialogDescription>
                    Enter the details of your new dependent here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="firstName" className="text-right">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={newDependent.firstName}
                      onChange={(e) => setNewDependent({...newDependent, firstName: e.target.value})}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="lastName" className="text-right">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      value={newDependent.lastName}
                      onChange={(e) => setNewDependent({...newDependent, lastName: e.target.value})}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="relationship" className="text-right">
                      Relationship
                    </Label>
                    <Select
                      value={newDependent.relationship}
                      onValueChange={(value) => setNewDependent({...newDependent, relationship: value})}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Spouse">Spouse</SelectItem>
                        <SelectItem value="Child">Child</SelectItem>
                        <SelectItem value="Parent">Parent</SelectItem>
                        <SelectItem value="Sibling">Sibling</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" onClick={() => setIsAddingDependent(false)}>Save changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Relationship</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUserData.dependents.map((dependent, index) => (
                <TableRow key={index}>
                  <TableCell>{dependent.firstName} {dependent.lastName}</TableCell>
                  <TableCell>{dependent.relationship}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2" />
            Loan Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan Type</TableHead>
                <TableHead>Amount Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Repayment Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockUserData.loanApplications.map((loan, index) => (
                <TableRow key={index}>
                  <TableCell>{loan.loanName}</TableCell>
                  <TableCell>${loan.amountRequested}</TableCell>
                  <TableCell>
                    <Badge variant={loan.status === "Approved" ? "success" : "warning"}>
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {loan.status === "Approved" && (
                      <div className="flex items-center space-x-2">
                        <Progress value={(loan.repaid / loan.amountApproved) * 100} className="w-[60%]" />
                        <span className="text-sm text-muted-foreground">
                          {((loan.repaid / loan.amountApproved) * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <Button variant="outline">New Loan Application</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="two-factor">Two-Factor Authentication</Label>
                <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
              </div>
              <Switch id="two-factor" />
            </div>
            <Button variant="outline">Change Password</Button>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  )
}