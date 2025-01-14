import React from 'react'
import LoanApply from './components/LoanApply'
import BottomNavigation from '../components/BottomNavigation'

export default function page() {
  return (
    <>
    
      {/*<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />*/}
      <main className="flex-1 p-8  bg-gray-100 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto ">

    <LoanApply/>
    </div>
    <BottomNavigation/>
        </main>
       
    </>
  )
}
