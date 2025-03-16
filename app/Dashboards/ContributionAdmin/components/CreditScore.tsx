import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TabsContent } from '@/components/ui/tabs'
import React from 'react'

export default function CreditScore() {
  return (
    <>
<TabsContent value="credit" className="space-y-4">
              <h2 className="text-2xl font-semibold mb-4 dark:text-white">Credit Rating</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Your Credit Score</CardTitle>
                  <CardDescription>View and understand your credit rating</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-6xl font-bold mb-4">720</div>
                    <Badge>Good</Badge>
                    <p className="mt-4 text-sm text-muted-foreground">Last updated: 7 days ago</p>
                  </div>
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-2">Factors Affecting Your Score</h3>
                    <ul className="list-disc list-inside space-y-2">
                      <li>Payment History: Excellent</li>
                      <li>Credit Utilization: Good</li>
                      <li>Length of Credit History: Fair</li>
                      <li>Types of Credit: Good</li>
                    </ul>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>View Detailed Report</Button>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Income Verification</CardTitle>
                  <CardDescription>Upload documents to verify your income</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="income-proof">Income Proof Document</Label>
                      <Input id="income-proof" type="file" />
                    </div>
                    <div>
                      <Label htmlFor="rental-income">Rental Income (if applicable)</Label>
                      <Input id="rental-income" type="number" placeholder="Enter monthly rental income" />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Submit for Verification</Button>
                </CardFooter>
              </Card>
            </TabsContent>
    </>
  )
}
