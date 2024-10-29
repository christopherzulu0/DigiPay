'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { TabsContent } from '@/components/ui/tabs'
import React,{useState} from 'react'

export default function Settings() {
   // New state for settings
   const [emailNotifications, setEmailNotifications] = useState(true)
   const [twoFactorAuth, setTwoFactorAuth] = useState(false)
   const [language, setLanguage] = useState('english')
   const [dataRetentionPeriod, setDataRetentionPeriod] = useState(12);
   const [isDarkMode, setIsDarkMode] = useState(false)


  return (
   <>
   <TabsContent value="settings" className="space-y-4">
                <h2 className="text-3xl font-bold">Settings</h2>
                <Card>
                  <CardHeader>
                    <CardTitle>System Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="notifications" className="text-base">Email Notifications</Label>
                          <p className="text-sm text-muted-foreground">Receive email notifications for important updates</p>
                        </div>
                        <Switch id="notifications" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="darkMode" className="text-base">Dark Mode</Label>
                          <p className="text-sm text-muted-foreground">Enable dark mode for the dashboard</p>
                        </div>
                        <Switch id="darkMode" checked={isDarkMode} onCheckedChange={setIsDarkMode} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="twoFactor" className="text-base">Two-Factor Authentication</Label>
                          <p className="text-sm text-muted-foreground">Enable 2FA for enhanced security</p>
                        </div>
                        <Switch id="twoFactor" checked={twoFactorAuth} onCheckedChange={setTwoFactorAuth} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="language" className="text-base">Language</Label>
                        <Select value={language} onValueChange={setLanguage}>
                          <SelectTrigger id="language">
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="spanish">Spanish</SelectItem>
                            <SelectItem value="french">French</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dataRetention" className="text-base">Data Retention Period (months)</Label>
                        <Slider
                          id="dataRetention"
                          min={1}
                          max={24}
                          step={1}
                          value={[dataRetentionPeriod]}
                          onValueChange={(value) => setDataRetentionPeriod(value[0])}
                        />
                        <div className="text-sm text-muted-foreground">{dataRetentionPeriod} months</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
   </>
  )
}
