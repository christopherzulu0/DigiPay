import React from 'react'
import LoanApply from './components/LoanApply'
import BottomNavigation from '../components/BottomNavigation'
import ContributionSummary from '../components/ContributionSummary'

export default function page() {
  return (
    <>
    
      {/*<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />*/}
      <main className="flex-1 p-8  ">
        <div className="max-w-3xl mx-auto ">
      
    <LoanApply/>
    </div>
        </main>
       
    </>
  )
}
