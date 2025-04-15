import React, { Suspense } from 'react'
import Kyc from './components/Kyc'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'


export default function page() {
  return (
    <>
   <Suspense fallback={<SkeletonLoader/>}>
   <Kyc/>
   </Suspense>
    </>

  )
}
