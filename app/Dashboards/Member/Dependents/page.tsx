import React, { Suspense } from 'react'
import BottomNavigation from '../components/BottomNavigation'
import Dependents from './components/Dependants'
import ContributionSummary from '../components/ContributionSummary'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

export default function page() {
  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <div className='flex h-screen '>
        <div className="max-w-5xl mx-auto">
    <Dependents/>
    </div>
        </div>
        </Suspense>
    </>

  )
}
