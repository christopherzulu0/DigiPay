'use server'

import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Features } from './components/Features'
import { LoanCategories } from './components/LoanCategories'
import { SavingGoals } from './components/SavingGoals'
import { FinancialEducation } from './components/FinancialEducation'
import { CreditRatingSystem } from './components/CreditRatingSystem'
import { Testimonials } from './components/Testimonials'
import { FAQ } from './components/FAQ'
import { CommunityJoin } from './components/CommunityJoin'
import { Footer } from './components/Footer'

// Function to fetch user data from the database
async function getUserData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: {
      clerkUserId,
    },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      memberId: true,
      status: true,
      role: true,
      joinedDate: true,
    },
  });
  return user;
}

export default async function LandingPage() {
  // Get the session using Clerk's auth function
  const session = auth();

  // If user is not authenticated, show landing page
  if (!session || !(await session).userId) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Header />
        <main className="flex-1">
          <Hero />
          <Features />
          <LoanCategories />
          <SavingGoals />
          <FinancialEducation />
          <CreditRatingSystem />
          <Testimonials />
          <FAQ />
          <CommunityJoin />
        </main>
        <Footer />
      </div>
    )
  }

  // Fetch the user's data using their Clerk user ID
  const user = await getUserData((await session).userId);

  // Redirect to complete-profile if the user doesn't exist
  if (!user) {
    redirect("/complete-profile");
  }

  // Redirect based on the user's role
  switch (user.role) {
    case "ADMIN":
      redirect("/Dashboards/Admin");
      break;
    case "GROUP_ADMIN":
      redirect("/cooperative");
      break;
    case "LOAN_ADMIN":
      redirect("/Dashboards/LoanApprover");
      break;
      case "CONTRIBUTION_ADMIN":
      redirect("/Dashboards/ContributionAdmin");
      break;
      case "KYC_ADMIN":
      redirect("/Dashboards/KycApprover");
      break;
    case "GROUP_MEMBER":
      redirect("/Dashboards/Member");
      break;
      case "GUEST":
        redirect("/pending-approval");
        break;
    default:
      // Redirect to a default page if the role is not recognized
      redirect("/Dashboards/Member");
  }
}

