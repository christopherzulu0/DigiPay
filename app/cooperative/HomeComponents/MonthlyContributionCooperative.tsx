'use client'
import React,{ useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface CooperativeStats {
  totalMembers: number;
  totalContributions: number;
  activeLoans: number;
  monthlyContribution: number;
  memberGrowth: number;
  contributionGrowth: number;
  loanGrowth: number;
}

export default function MonthlyContributionCooperative() {
  const [stats, setStats] = useState<CooperativeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCooperativeStats = async () => {
      try {
        const response = await fetch('/api/cooperative/stats');
        if (!response.ok) {
          throw new Error('Failed to fetch cooperative statistics');
        }
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError('Failed to load cooperative statistics');
        console.error('Error fetching cooperative stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCooperativeStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        {error}
      </div>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Members</CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            className="h-4 w-4 text-muted-foreground"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.totalMembers.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {stats?.memberGrowth ? (stats.memberGrowth >= 0 ? '+' : '') + stats.memberGrowth.toFixed(1) : '0'}% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            className="h-4 w-4 text-muted-foreground"
          >
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ZMW {stats?.totalContributions.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            {stats?.contributionGrowth ? (stats.contributionGrowth >= 0 ? '+' : '') + stats.contributionGrowth.toFixed(1) : '0'}% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            className="h-4 w-4 text-muted-foreground"
          >
            <rect width="20" height="14" x="2" y="5" rx="2" />
            <path d="M2 10h20" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.activeLoans.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {stats?.loanGrowth ? (stats.loanGrowth >= 0 ? '+' : '') + stats.loanGrowth.toFixed(1) : '0'}% from last month
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Contribution</CardTitle>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            className="h-4 w-4 text-muted-foreground"
          >
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ZMW {stats?.monthlyContribution.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">Required monthly contribution</p>
        </CardContent>
      </Card>
    </>
  );
}