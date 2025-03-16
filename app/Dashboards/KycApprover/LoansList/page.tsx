import React, { Suspense } from 'react'
import Loans from './components/Loans'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <Loans/>
    </Suspense>
    </>
  )
}
