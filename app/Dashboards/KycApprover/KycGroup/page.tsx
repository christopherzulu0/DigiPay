import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import React, { Suspense } from 'react'
import Kyc from './components/Kyc'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <Kyc/>
    </Suspense>
    </>
  )
}
