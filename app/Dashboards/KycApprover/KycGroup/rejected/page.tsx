import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import { RejectedKYCs } from './compnents/RejectedKYCs'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <RejectedKYCs/>
    </Suspense>
    </>
  )
}
