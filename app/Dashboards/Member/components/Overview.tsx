'use client'

import React, { useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { CreditCard, Upload, Users, Wallet } from 'lucide-react'
import { AreaChart, Card as RechartsCard, DonutChart } from '@tremor/react'


const dependents = [
    { id: 1, firstName: 'Jane', lastName: 'Doe', relationship: 'Spouse', dob: new Date('1992-05-15') },
    { id: 2, firstName: 'John', lastName: 'Doe Jr.', relationship: 'Child', dob: new Date('2015-03-22') },
  ]


  
  const bankAccounts = [
    { id: 1, accountName: 'John Doe', accountNumber: '1234567890', bankName: 'Bank of Zambia', sortCode: '123456' },
  ]


  const creditScoreHistory = [
    { date: '2023-01', score: 680 },
    { date: '2023-02', score: 690 },
    { date: '2023-03', score: 700 },
    { date: '2023-04', score: 710 },
    { date: '2023-05', score: 715 },
    { date: '2023-06', score: 720 },
  ]
  

  const recentTransactions = [
    { id: 1, type: 'Repayment', amount: 500, date: new Date('2023-06-15') },
    { id: 2, type: 'Disbursement', amount: 5000, date: new Date('2023-06-01') },
    { id: 3, type: 'Repayment', amount: 500, date: new Date('2023-05-15') },
  ]

  const upcomingPayments = [
    { id: 1, description: 'Loan Repayment', amount: 500, dueDate: new Date('2023-07-15') },
    { id: 2, description: 'Insurance Premium', amount: 100, dueDate: new Date('2023-07-20') },
  ]

  const recentNotifications = [
    { id: 1, message: 'Your loan application has been approved', date: new Date('2023-06-10'), read: false },
    { id: 2, message: 'Upcoming payment due in 3 days', date: new Date('2023-06-12'), read: false },
    { id: 3, message: 'New credit score update available', date: new Date('2023-06-14'), read: true },
  ]

  const creditRating = {
    ratingLevel: 'Good',
    score: 720,
    factors: [
      { name: 'Payment History', score: 35, maxScore: 40 },
      { name: 'Credit Utilization', score: 25, maxScore: 30 },
      { name: 'Length of Credit History', score: 12, maxScore: 15 },
      { name: 'Credit Mix', score: 8, maxScore: 10 },
      { name: 'New Credit', score: 5, maxScore: 5 }
    ]
  }

export default function Overview({ userData = {} }) {
    const [kycStatus, setKycStatus] = useState('pending')

    const [dependants, setDependants] = useState([
        { id: 1, name: 'Jane Doe', relationship: 'Spouse', dateOfBirth: '1990-05-15' },
        { id: 2, name: 'John Doe Jr.', relationship: 'Child', dateOfBirth: '2015-03-22' },
      ])


      const user = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        nrcPassportNumber: '123456789',
        status: 'Active',
        avatarUrl: '/placeholder.svg?height=40&width=40',
        ...userData
      }


  return (
    <TabsContent value="overview">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Your account details and personal information</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="personal-info">
                      <AccordionTrigger>View Personal Information</AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-6">
                          <div className="flex items-center space-x-4">
                            <Avatar className="h-20 w-20">
                              <AvatarImage src={user.avatarUrl} alt={`${user.firstName} ${user.lastName}`} />
                              <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="text-2xl font-semibold">{user.firstName} {user.lastName}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              <Badge variant="outline" className="mt-2">{user.status}</Badge>
                            </div>
                          </div>
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor="nrc-passport">NRC/Passport Number</Label>
                              <Input id="nrc-passport" value={user.nrcPassportNumber} readOnly />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="primary-contact">Primary Contact</Label>
                              <Input id="primary-contact" value={user.primaryContact} readOnly />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="gender">Gender</Label>
                              <Input id="gender" value={user.gender} readOnly />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="dob">Date of Birth</Label>
                              <Input id="dob" value={user?.dob?.toLocaleDateString()} readOnly />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                              <Label htmlFor="address">Residential Address</Label>
                              <Input id="address" value={user.residentialAddress} readOnly />
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="dependents">
                      <AccordionTrigger>View Dependents</AccordionTrigger>
                      <AccordionContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Relationship</TableHead>
                              <TableHead>Date of Birth</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {dependents.map((dependent) => (
                              <TableRow key={dependent.id}>
                                <TableCell>{dependent.firstName} {dependent.lastName}</TableCell>
                                <TableCell>{dependent.relationship}</TableCell>
                                <TableCell>{dependent?.dob?.toLocaleDateString()}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Member Since:</span>
                        <span>{user?.joinedDate?.toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Role:</span>
                        <span>{user.role}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>KYC Status:</span>
                        <Badge variant={kycStatus === 'approved' ? 'success' : 'warning'}>{kycStatus}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    
                    <CardTitle>Credit Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{creditRating.score}</div>
                    <p className="text-sm text-muted-foreground">{creditRating.ratingLevel}</p>
                    <p className="text-xs text-muted-foreground mt-2">Last updated: {creditRating?.lastUpdated?.toLocaleDateString()}</p>
                    <RechartsCard className="mt-4">
                      <AreaChart
                        className="h-32 mt-4"
                        data={creditScoreHistory}
                        index="date"
                        categories={["score"]}
                        colors={["blue"]}
                        valueFormatter={(value) => `${value}`}
                        yAxisWidth={30}
                      />
                    </RechartsCard>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Access</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col space-y-2">
                      <Button variant="outline" className="justify-start">
                        <CreditCard className="mr-2 h-4 w-4" />
                        Apply for a Loan
                      </Button>
                      <Button variant="outline" className="justify-start">
                        <Wallet className="mr-2 h-4 w-4" />
                        Make a Payment
                      </Button>
                      <Button variant="outline" className="justify-start">
                        <Users className="mr-2 h-4 w-4" />
                        Manage Dependents
                      </Button>
                      <Button variant="outline" className="justify-start">
                        <Upload className="mr-2 h-4 w-4" />
                        Update KYC Documents
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentTransactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>{transaction.type}</TableCell>
                          <TableCell>${transaction.amount}</TableCell>
                          <TableCell>{transaction?.date?.toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Due Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {upcomingPayments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{payment.description}</TableCell>
                          <TableCell>${payment.amount}</TableCell>
                          <TableCell>{payment?.dueDate?.toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Recent Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px]">
                  {recentNotifications.map((notification) => (
                    <div key={notification.id} className="flex items-center space-x-4 mb-4">
                      <div className={`w-2 h-2 rounded-full ${notification.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                      <div>
                        <p className="text-sm">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">{notification.date.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
  )
}


