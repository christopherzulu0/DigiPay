import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Plus } from 'lucide-react'
import React from 'react'


const mockBankAccounts = [
    { id: 1, accountName: "John Doe Checking", accountNumber: "1234567890", bankName: "Big Bank", sortCode: "010203" },
    { id: 2, accountName: "John Doe Savings", accountNumber: "0987654321", bankName: "Safe Bank", sortCode: "040506" },
  ]
  
  const mockMobileMoneyAccounts = [
    { id: 1, network: "MobilePay", accountNumber: "0123456789" },
    { id: 2, network: "QuickCash", accountNumber: "9876543210" },
  ]

  
export default function Accounts() {
  return (
   <>
    <TabsContent value="accounts" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Linked Accounts</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Bank Accounts</CardTitle>
                  <CardDescription>Manage your linked bank accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Account Name</TableHead>
                        <TableHead>Account Number</TableHead>
                        <TableHead>Bank Name</TableHead>
                        <TableHead>Sort Code</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockBankAccounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell>{account.accountName}</TableCell>
                          <TableCell>{account.accountNumber}</TableCell>
                          <TableCell>{account.bankName}</TableCell>
                          <TableCell>{account.sortCode}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Bank Account
                  </Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Mobile Money Accounts</CardTitle>
                  <CardDescription>Manage your linked mobile money accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Network</TableHead>
                        <TableHead>Account Number</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockMobileMoneyAccounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell>{account.network}</TableCell>
                          <TableCell>{account.accountNumber}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Mobile Money Account
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
   </>
  )
}
