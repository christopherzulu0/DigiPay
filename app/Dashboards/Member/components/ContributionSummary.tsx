'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusIcon, CalendarIcon } from 'lucide-react'

interface Contribution {
  id: number;
  amount: number;
  contributionDate: string;
  status: string;
  // Add other fields as necessary
}

interface ContributionData {
  contributions: Contribution[];
}

export function ContributionSummary() {
  const [data, setData] = useState<ContributionData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchContributionData() {
      try {
        const response = await fetch('/api/contributions')
        if (!response.ok) {
          const errorBody = await response.text();
          console.error('API response:', response.status, response.statusText, errorBody);
          throw new Error(`Failed to fetch contribution data: ${response.status} ${response.statusText}`);
        }
        const jsonData: ContributionData = await response.json()
        setData(jsonData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        console.error('Error details:', err);
      } finally {
        setIsLoading(false)
      }
    }

    fetchContributionData()
  }, [])

  if (isLoading) {
    return <div>Loading contribution data...</div>
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
        <h2 className="font-bold">Error fetching contribution data:</h2>
        <p>{error}</p>
        <p>Please try refreshing the page or contact support if the problem persists.</p>
      </div>
    );
  }

  if (!data || data.contributions.length === 0) {
    return <div>No contribution data available</div>
  }

  const totalContributions = data.contributions.reduce((sum, contrib) => sum + contrib.amount, 0)
  const activeContributions = data.contributions.filter(contrib => contrib.status === 'ACTIVE').length
  const nextPayment = data.contributions.find(contrib => contrib.status === 'PENDING')

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
          <PlusIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">ZMK {totalContributions.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground">
            Across {activeContributions} active contributions
          </p>
        </CardContent>
      </Card>
      {nextPayment && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Contribution Payment</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">ZMK {nextPayment.amount.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Due on {new Date(nextPayment.contributionDate).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
          {/* <CreditScore className="h-4 w-4 text-muted-foreground" /> */}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">720</div>
          <p className="text-xs text-muted-foreground">
            Good - Last updated 7 days ago
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

