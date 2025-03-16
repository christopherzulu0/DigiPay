import React, { Suspense } from 'react'
import { EnhancedActiveLoanManagement } from './components/EnhancedActiveLoanManagement'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <EnhancedActiveLoanManagement />
    </Suspense>
    </>
  )
}
