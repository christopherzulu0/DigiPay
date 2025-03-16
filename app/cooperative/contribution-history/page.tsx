import React, { Suspense } from 'react'
import { ContributionHistory } from './history/components/ContributionHistory'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <ContributionHistory/>
    </Suspense>
    </>
  )
}
