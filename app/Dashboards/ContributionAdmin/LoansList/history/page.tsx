import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import { LoanHistory } from './components/LoanHistory'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <LoanHistory />
    </Suspense>
    </>
  )
}
