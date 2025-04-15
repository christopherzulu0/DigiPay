"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CommissionOverview } from "@/components/commission/commission-overview"
import { GatewayPartnerCommission } from "@/components/commission/gateway-partner-commission"
import { DigiPayCommission } from "@/components/commission/digipay-commission"
import { CommissionAgreements } from "@/components/commission/commission-agreements"
import { CommissionReports } from "@/components/commission/commission-reports"
import { CommissionForecast } from "@/components/commission/commission-forecast"
import { CommissionSettings } from "@/components/commission/commission-settings"
import { Button } from "@/components/ui/button"
import { BarChart3, Calculator, FileText, HandCoins, HelpCircle, Settings, TrendingUp, Users } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { motion } from "framer-motion"

export default function CommissionPage() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Commission Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage, calculate, and analyze commissions for gateway partners and DigiPay
          </p>
        </div>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Get help with commission management</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button variant="outline" onClick={() => setActiveTab("settings")}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="bg-background sticky top-0 z-10 pb-4 pt-1">
          <TabsList className="grid grid-cols-3 md:grid-cols-7 w-full">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden md:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="gateway" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden md:inline">Gateway Partners</span>
            </TabsTrigger>
            {/* <TabsTrigger value="digipay" className="flex items-center gap-2">
              <HandCoins className="h-4 w-4" />
              <span className="hidden md:inline">DigiPay</span>
            </TabsTrigger> */}
            <TabsTrigger value="agreements" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden md:inline">Agreements</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="hidden md:inline">Reports</span>
            </TabsTrigger>
            {/* <TabsTrigger value="forecast" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden md:inline">Forecast</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden md:inline">Settings</span>
            </TabsTrigger> */}
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4">
          <CommissionOverview />
        </TabsContent>

        <TabsContent value="gateway" className="space-y-4">
          <GatewayPartnerCommission />
        </TabsContent>

        {/* <TabsContent value="digipay" className="space-y-4">
          <DigiPayCommission />
        </TabsContent> */}

        <TabsContent value="agreements" className="space-y-4">
          <CommissionAgreements />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <CommissionReports />
        </TabsContent>

        {/* <TabsContent value="forecast" className="space-y-4">
          <CommissionForecast />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <CommissionSettings />
        </TabsContent> */}
      </Tabs>
    </motion.div>
  )
}

