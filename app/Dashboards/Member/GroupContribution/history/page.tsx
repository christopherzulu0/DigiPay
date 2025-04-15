import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import { ContributionHistory } from './components/ContributionHistory'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <ContributionHistory />
    </Suspense>
    </>
  )
}
