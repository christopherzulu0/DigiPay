import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"

import '../globals.css'

export const metadata: Metadata = {
  title: "Cooperative Loan Group Dashboard",
  description: "Manage your cooperative loan group efficiently",
}

export default function CooperativeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row min-h-screen">
        <div className="hidden lg:block">
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}


