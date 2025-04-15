"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Calculator, Download, Filter, Plus, RefreshCw, Search, SlidersHorizontal } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const commissionHistory = [
  { month: "Jan", commission: 8700 },
  { month: "Feb", commission: 9100 },
  { month: "Mar", commission: 10200 },
  { month: "Apr", commission: 11500 },
  { month: "May", commission: 12300 },
  { month: "Jun", commission: 11800 },
]

const digiPayAgreements = [
  {
    id: 1,
    name: "Standard Agreement",
    type: "Percentage",
    rate: "1.8%",
    transactionVolume: "$1,250,456.78",
    calculatedCommission: "$22,508.22",
    status: "Active",
  },
  {
    id: 2,
    name: "Premium Agreement",
    type: "Tiered",
    rate: "1.5% - 2.0%",
    transactionVolume: "$876,543.21",
    calculatedCommission: "$15,777.78",
    status: "Active",
  },
  {
    id: 3,
    name: "Enterprise Agreement",
    type: "Fixed + Percentage",
    rate: "$1000 + 1.2%",
    transactionVolume: "$2,765,432.10",
    calculatedCommission: "$34,185.18",
    status: "Active",
  },
  {
    id: 4,
    name: "Small Business",
    type: "Percentage",
    rate: "2.0%",
    transactionVolume: "$354,321.09",
    calculatedCommission: "$7,086.42",
    status: "Inactive",
  },
]

export function DigiPayCommission() {
  const [selectedAgreement, setSelectedAgreement] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Search agreements..." className="w-full pl-8" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Agreement
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>DigiPay Commission Overview</CardTitle>
            <CardDescription>Commission earned by DigiPay based on agreements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={commissionHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [`$${value.toLocaleString()}`, "Commission"]}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="commission"
                    name="DigiPay Commission"
                    stroke="#8884d8"
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Commission Summary</CardTitle>
            <CardDescription>Current period commission breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">Total Transaction Volume</div>
                  <div className="font-semibold">$5,246,753.18</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">Average Commission Rate</div>
                  <div className="font-semibold">1.65%</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">Total Commission</div>
                  <div className="font-semibold">$79,557.60</div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="text-sm font-medium mb-2">Commission by Agreement Type</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Percentage-based</div>
                    <div>$29,594.64</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Tiered</div>
                    <div>$15,777.78</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">Fixed + Percentage</div>
                    <div>$34,185.18</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>DigiPay Commission Agreements</CardTitle>
          <CardDescription>Manage and calculate commission based on different agreement types</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Agreement Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Transaction Volume</TableHead>
                <TableHead>Calculated Commission</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {digiPayAgreements.map((agreement) => (
                <TableRow key={agreement.id}>
                  <TableCell className="font-medium">{agreement.name}</TableCell>
                  <TableCell>{agreement.type}</TableCell>
                  <TableCell>{agreement.rate}</TableCell>
                  <TableCell>{agreement.transactionVolume}</TableCell>
                  <TableCell>{agreement.calculatedCommission}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        agreement.status === "Active"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {agreement.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedAgreement(agreement.name)}>
                      <Calculator className="h-4 w-4 mr-2" />
                      Calculate
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedAgreement && (
        <Card>
          <CardHeader>
            <CardTitle>Commission Calculator - {selectedAgreement}</CardTitle>
            <CardDescription>
              Calculate DigiPay commission based on transaction volume and agreement terms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="agreement-type">Agreement Type</Label>
                  <Select defaultValue="percentage">
                    <SelectTrigger id="agreement-type">
                      <SelectValue placeholder="Select agreement type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="tiered">Tiered</SelectItem>
                      <SelectItem value="fixed-percentage">Fixed + Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rate">Rate (%)</Label>
                  <Input id="rate" type="number" step="0.01" defaultValue="1.8" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fixed-amount">Fixed Amount ($)</Label>
                  <Input id="fixed-amount" type="number" step="0.01" defaultValue="0" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction-volume">Transaction Volume ($)</Label>
                  <Input id="transaction-volume" type="number" step="0.01" defaultValue="1250456.78" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="time-period">Time Period</Label>
                  <Select defaultValue="monthly">
                    <SelectTrigger id="time-period">
                      <SelectValue placeholder="Select time period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction-count">Transaction Count</Label>
                  <Input id="transaction-count" type="number" defaultValue="18750" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adjustment">Adjustment ($)</Label>
                  <Input id="adjustment" type="number" step="0.01" defaultValue="0" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input id="notes" placeholder="Add any additional notes" />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div className="text-2xl font-bold">
              Calculated Commission: <span className="text-primary">$22,508.22</span>
            </div>
            <div className="space-x-2">
              <Button variant="outline" onClick={() => setSelectedAgreement(null)}>
                Cancel
              </Button>
              <Button>Save Calculation</Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}

