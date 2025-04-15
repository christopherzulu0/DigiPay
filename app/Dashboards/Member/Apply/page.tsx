import React, { Suspense } from 'react'
import LoanApply from './components/LoanApply'
import BottomNavigation from '../components/BottomNavigation'
import ContributionSummary from '../components/ContributionSummary'
import RoleProtection from '@/app/components/RoleProtection'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    // <RoleProtection>
      <Suspense fallback={<SkeletonLoader/>}>
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <LoanApply/>
        </div>
      </main>
      </Suspense>
    // </RoleProtection>
  )
}
