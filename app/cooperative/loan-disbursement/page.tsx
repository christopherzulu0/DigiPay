import React, { Suspense } from 'react'
import { LoanDisbursement } from './components/LoanDisbursement'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <LoanDisbursement/>
    </Suspense>
    </>
  )
}
