import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import ClientLayout from "./layout-client"
import { SidebarProvider } from "@/components/ui/sidebar"
import { ClerkProvider } from "@clerk/nextjs"
import { Toaster } from "sonner"

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
})

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
})

export const metadata: Metadata = {
  title: "DigiPay - Digital Payment Solutions",
  description: "Secure and efficient digital payment solutions",
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {


  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
      <ClerkProvider>
        <ClientLayout>
          {children}
          <Toaster position="top-right" />
        </ClientLayout>
      </ClerkProvider>
      </body>
    </html>
  )
}
