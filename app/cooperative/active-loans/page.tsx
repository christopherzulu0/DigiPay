import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import { EnhancedActiveLoanManagement } from './components/EnhancedActiveLoanManagement'

export default function page() {
  return (
    <>
     <Suspense fallback={<SkeletonLoader/>}>
     <EnhancedActiveLoanManagement/>
     </Suspense>
    </>
  )
}
