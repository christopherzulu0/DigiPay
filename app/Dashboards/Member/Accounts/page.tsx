import React from 'react'
import BottomNavigation from '../components/BottomNavigation'
import Accounts from './components/Accounts'
import ContributionSummary from '../components/ContributionSummary'
import RoleProtection from '@/app/components/RoleProtection'

export default function page() {
  return (
    <RoleProtection>
      <main className="flex-1 p-8 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto">
          <Accounts/>
        </div>
      </main>
    </RoleProtection>
  )
}
