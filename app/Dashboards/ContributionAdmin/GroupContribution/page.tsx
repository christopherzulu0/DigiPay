import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import Contributions from './components/Contribution'

export default function page() {
  return (
   <>
   <Suspense fallback={<SkeletonLoader/>}>
   <Contributions/>
   </Suspense>
   </>
  )
}
