import React, { Suspense } from 'react'
import { MemberPayments } from './components/MemberPayments'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
      <Suspense fallback={<SkeletonLoader />}>
        <MemberPayments />
      </Suspense>
    </>
  )
}
