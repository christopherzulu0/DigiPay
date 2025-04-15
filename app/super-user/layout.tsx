import "./globals.css"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Sidebar } from "../../components/sidebars/administrator/sidebar"
import { TopNav } from "@/components/top-nav"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SettingsProvider } from "@/contexts/settings-context"
import type React from "react"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "DigiPay Admin",
  description: "A modern, responsive financial dashboard",
  
}

export default function SuperUserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <SettingsProvider>
        <TooltipProvider delayDuration={0}>
          <div className="min-h-screen flex">
            <Sidebar />
            <div className="flex-1">
              <TopNav />
              <div className="container mx-auto p-6 max-w-7xl">
                <main className="w-full">{children}</main>
              </div>
            </div>
          </div>
        </TooltipProvider>
      </SettingsProvider>
    </ThemeProvider>
  )
}


