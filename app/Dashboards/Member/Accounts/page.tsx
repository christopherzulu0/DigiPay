import React from 'react'
import BottomNavigation from '../components/BottomNavigation'
import Accounts from './components/Accounts'

export default function page() {
  return (
    <>
     <main className="flex-1 p-8  bg-gray-100 dark:bg-gray-900">
     <div className="max-w-3xl mx-auto ">
    <Accounts/>
    </div>
     </main>
    <BottomNavigation/>
    </>

  )
}
