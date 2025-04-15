"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Check, ChevronsUpDown, Lock, Save, Settings, Shield } from "lucide-react"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function CommissionSettings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [autoCalculation, setAutoCalculation] = useState(true)
  const [approvalRequired, setApprovalRequired] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  const handleSaveSettings = () => {
    toast.success("Settings saved successfully")
  }

  const handleResetSettings = () => {
    toast.success("Settings reset to defaults")
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Commission Settings</h2>
          <p className="text-muted-foreground">Configure commission calculation parameters and system preferences</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleResetSettings}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSaveSettings}>
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="calculation" className="flex items-center gap-2">
            <ChevronsUpDown className="h-4 w-4" />
            Calculation
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="approvals" className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            Approvals
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Configure general system settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger id="currency">
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD ($)</SelectItem>
                      <SelectItem value="eur">EUR (€)</SelectItem>
                      <SelectItem value="gbp">GBP (£)</SelectItem>
                      <SelectItem value="jpy">JPY (¥)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date-format">Date Format</Label>
                  <Select defaultValue="mdy">
                    <SelectTrigger id="date-format">
                      <SelectValue placeholder="Select date format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY/MM/DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select defaultValue="utc">
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="est">Eastern Time (ET)</SelectItem>
                      <SelectItem value="cst">Central Time (CT)</SelectItem>
                      <SelectItem value="mst">Mountain Time (MT)</SelectItem>
                      <SelectItem value="pst">Pacific Time (PT)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fiscal-year">Fiscal Year Start</Label>
                  <Select defaultValue="jan">
                    <SelectTrigger id="fiscal-year">
                      <SelectValue placeholder="Select fiscal year start" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jan">January</SelectItem>
                      <SelectItem value="apr">April</SelectItem>
                      <SelectItem value="jul">July</SelectItem>
                      <SelectItem value="oct">October</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="dark-mode">Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable dark mode for the commission management interface
                    </p>
                  </div>
                  <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="auto-calculation">Automatic Calculation</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically calculate commissions when transaction data changes
                    </p>
                  </div>
                  <Switch id="auto-calculation" checked={autoCalculation} onCheckedChange={setAutoCalculation} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="default-view">Default View</Label>
                <Select defaultValue="overview">
                  <SelectTrigger id="default-view">
                    <SelectValue placeholder="Select default view" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overview">Overview</SelectItem>
                    <SelectItem value="gateway">Gateway Partners</SelectItem>
                    <SelectItem value="digipay">DigiPay</SelectItem>
                    <SelectItem value="agreements">Agreements</SelectItem>
                    <SelectItem value="reports">Reports</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Configure data retention and export settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="data-retention">Data Retention Period</Label>
                <Select defaultValue="36">
                  <SelectTrigger id="data-retention">
                    <SelectValue placeholder="Select data retention period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 Months</SelectItem>
                    <SelectItem value="24">24 Months</SelectItem>
                    <SelectItem value="36">36 Months</SelectItem>
                    <SelectItem value="60">60 Months</SelectItem>
                    <SelectItem value="unlimited">Unlimited</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="export-format">Default Export Format</Label>
                <Select defaultValue="xlsx">
                  <SelectTrigger id="export-format">
                    <SelectValue placeholder="Select export format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="auto-backup">Automatic Backups</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically backup commission data on a regular schedule
                    </p>
                  </div>
                  <Switch id="auto-backup" defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Calculation Settings</CardTitle>
              <CardDescription>Configure how commissions are calculated</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="calculation-frequency">Calculation Frequency</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger id="calculation-frequency">
                      <SelectValue placeholder="Select calculation frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rounding-method">Rounding Method</Label>
                  <Select defaultValue="nearest">
                    <SelectTrigger id="rounding-method">
                      <SelectValue placeholder="Select rounding method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nearest">Nearest (0.5 → 1)</SelectItem>
                      <SelectItem value="up">Round Up (0.1 → 1)</SelectItem>
                      <SelectItem value="down">Round Down (0.9 → 0)</SelectItem>
                      <SelectItem value="truncate">Truncate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="decimal-places">Decimal Places</Label>
                  <Select defaultValue="2">
                    <SelectTrigger id="decimal-places">
                      <SelectValue placeholder="Select decimal places" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="4">4</SelectItem>
                      <SelectItem value="6">6</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calculation-method">Default Calculation Method</Label>
                  <Select defaultValue="percentage">
                    <SelectTrigger id="calculation-method">
                      <SelectValue placeholder="Select calculation method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="tiered">Tiered</SelectItem>
                      <SelectItem value="fixed">Fixed Amount</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="advanced">
                  <AccordionTrigger>Advanced Calculation Settings</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="tax-handling">Tax Handling</Label>
                        <Select defaultValue="exclusive">
                          <SelectTrigger id="tax-handling">
                            <SelectValue placeholder="Select tax handling" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="inclusive">Tax Inclusive</SelectItem>
                            <SelectItem value="exclusive">Tax Exclusive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label htmlFor="include-refunds">Include Refunds</Label>
                            <p className="text-sm text-muted-foreground">
                              Include refunded transactions in commission calculations
                            </p>
                          </div>
                          <Switch id="include-refunds" defaultChecked />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label htmlFor="include-chargebacks">Include Chargebacks</Label>
                            <p className="text-sm text-muted-foreground">
                              Include chargeback transactions in commission calculations
                            </p>
                          </div>
                          <Switch id="include-chargebacks" defaultChecked />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="minimum-threshold">Minimum Payment Threshold</Label>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">$</span>
                          <Input id="minimum-threshold" type="number" defaultValue="100" />
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="auto-calculation-switch">Automatic Calculation</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically calculate commissions based on transaction data
                    </p>
                  </div>
                  <Switch id="auto-calculation-switch" checked={autoCalculation} onCheckedChange={setAutoCalculation} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default Rates</CardTitle>
              <CardDescription>Set default commission rates for new agreements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="default-gateway-rate">Default Gateway Partner Rate (%)</Label>
                  <Input id="default-gateway-rate" type="number" step="0.01" defaultValue="2.5" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="default-digipay-rate">Default DigiPay Rate (%)</Label>
                  <Input id="default-digipay-rate" type="number" step="0.01" defaultValue="1.8" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="default-fixed-fee">Default Fixed Fee ($)</Label>
                  <Input id="default-fixed-fee" type="number" step="0.01" defaultValue="0.00" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="default-minimum-fee">Default Minimum Fee ($)</Label>
                  <Input id="default-minimum-fee" type="number" step="0.01" defaultValue="0.00" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure when and how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="notifications-enabled">Enable Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive notifications about commission events</p>
                  </div>
                  <Switch
                    id="notifications-enabled"
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                  />
                </div>
              </div>

              {notificationsEnabled && (
                <>
                  <div className="space-y-2">
                    <Label>Notification Methods</Label>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex items-center space-x-2">
                        <Switch id="email-notifications" defaultChecked />
                        <Label htmlFor="email-notifications">Email</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="sms-notifications" />
                        <Label htmlFor="sms-notifications">SMS</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="push-notifications" defaultChecked />
                        <Label htmlFor="push-notifications">Push Notifications</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="in-app-notifications" defaultChecked />
                        <Label htmlFor="in-app-notifications">In-App</Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Notification Events</Label>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="commission-calculated">Commission Calculated</Label>
                          <p className="text-sm text-muted-foreground">Notify when new commissions are calculated</p>
                        </div>
                        <Switch id="commission-calculated" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="commission-paid">Commission Paid</Label>
                          <p className="text-sm text-muted-foreground">Notify when commissions are paid out</p>
                        </div>
                        <Switch id="commission-paid" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="agreement-expiring">Agreement Expiring</Label>
                          <p className="text-sm text-muted-foreground">Notify when agreements are about to expire</p>
                        </div>
                        <Switch id="agreement-expiring" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="rate-changed">Rate Changed</Label>
                          <p className="text-sm text-muted-foreground">Notify when commission rates are changed</p>
                        </div>
                        <Switch id="rate-changed" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="threshold-reached">Threshold Reached</Label>
                          <p className="text-sm text-muted-foreground">Notify when commission thresholds are reached</p>
                        </div>
                        <Switch id="threshold-reached" defaultChecked />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notification-frequency">Notification Frequency</Label>
                    <Select defaultValue="realtime">
                      <SelectTrigger id="notification-frequency">
                        <SelectValue placeholder="Select notification frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realtime">Real-time</SelectItem>
                        <SelectItem value="hourly">Hourly Digest</SelectItem>
                        <SelectItem value="daily">Daily Digest</SelectItem>
                        <SelectItem value="weekly">Weekly Digest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Workflow</CardTitle>
              <CardDescription>Configure approval requirements for commission actions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="approval-required">Require Approvals</Label>
                    <p className="text-sm text-muted-foreground">
                      Require approval for commission calculations and payments
                    </p>
                  </div>
                  <Switch id="approval-required" checked={approvalRequired} onCheckedChange={setApprovalRequired} />
                </div>
              </div>

              {approvalRequired && (
                <>
                  <div className="space-y-2">
                    <Label>Actions Requiring Approval</Label>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="approve-calculations">Commission Calculations</Label>
                          <p className="text-sm text-muted-foreground">Require approval for commission calculations</p>
                        </div>
                        <Switch id="approve-calculations" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="approve-payments">Commission Payments</Label>
                          <p className="text-sm text-muted-foreground">Require approval for commission payments</p>
                        </div>
                        <Switch id="approve-payments" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="approve-agreements">New Agreements</Label>
                          <p className="text-sm text-muted-foreground">
                            Require approval for new commission agreements
                          </p>
                        </div>
                        <Switch id="approve-agreements" defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="approve-rate-changes">Rate Changes</Label>
                          <p className="text-sm text-muted-foreground">Require approval for commission rate changes</p>
                        </div>
                        <Switch id="approve-rate-changes" defaultChecked />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="approval-threshold">Approval Threshold ($)</Label>
                    <Input id="approval-threshold" type="number" step="0.01" defaultValue="10000.00" />
                    <p className="text-sm text-muted-foreground">
                      Amounts above this threshold require additional approval
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="approvers">Default Approvers</Label>
                    <Select defaultValue="finance">
                      <SelectTrigger id="approvers">
                        <SelectValue placeholder="Select default approvers" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="finance">Finance Team</SelectItem>
                        <SelectItem value="management">Management</SelectItem>
                        <SelectItem value="admin">System Administrators</SelectItem>
                        <SelectItem value="custom">Custom Group</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure security settings for commission management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Access Control</Label>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="restrict-sensitive-data">Restrict Sensitive Data</Label>
                      <p className="text-sm text-muted-foreground">Limit access to sensitive commission data</p>
                    </div>
                    <Switch id="restrict-sensitive-data" defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="audit-logging">Enable Audit Logging</Label>
                      <p className="text-sm text-muted-foreground">Log all actions related to commission management</p>
                    </div>
                    <Switch id="audit-logging" defaultChecked />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="two-factor">Require Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">Require 2FA for sensitive commission operations</p>
                    </div>
                    <Switch id="two-factor" defaultChecked />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="data-encryption">Data Encryption Level</Label>
                <Select defaultValue="aes256">
                  <SelectTrigger id="data-encryption">
                    <SelectValue placeholder="Select encryption level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="aes256">AES-256</SelectItem>
                    <SelectItem value="enhanced">Enhanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
                <Input id="session-timeout" type="number" defaultValue="30" />
                <p className="text-sm text-muted-foreground">Automatically log out after period of inactivity</p>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <div className="flex items-center text-sm text-muted-foreground">
                <Lock className="mr-2 h-4 w-4" />
                All commission data is encrypted and securely stored
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}

