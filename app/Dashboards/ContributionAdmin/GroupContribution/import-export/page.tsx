'use client'

import { ContributionImportExport } from './components/ContributionImportExport'

export default function ContributionImportExportPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Manage Contributions</h1>
        <p className="text-muted-foreground">Import and export contribution data</p>
      </div>
      <ContributionImportExport />
    </div>
  )
} 