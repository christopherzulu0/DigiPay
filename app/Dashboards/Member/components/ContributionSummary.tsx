'use client'

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusIcon, CalendarIcon, BarChart } from 'lucide-react';
import axios from 'axios';
import { useToast } from '@/hooks/use-toast';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Progress } from "@/components/ui/progress";

// First, let's add type definition for contributions
interface Contribution {
  amount: number;
  status: string;
  nextPaymentAmount?: number;
  nextPaymentDate?: string;
}

function Summary() {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: creditScore } = useQuery({
    queryKey: ['creditScore'],
    queryFn: async () => {
      const response = await axios.get('/api/credit-score');
      return response.data;
    }
  });

  useEffect(() => {
    const fetchContributionData = async () => {
      try {
        const response = await axios.get('/api/contributions'); // Call the API directly
        setContributions(response.data);
      } catch (err) {
        console.error('Error fetching contributions:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch contributions');
        toast({
          title: "Error",
          description: "Failed to fetch contributions. Please try again.",
          variant: "destructive",
          duration: 5000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchContributionData();
  }, [toast]);

  if (isLoading) {
    return <div>Loading contribution data...</div>;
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

  const totalContributions = contributions
    .filter(contrib => contrib.status === 'Approved')
    .reduce((sum, contrib) => sum + contrib.amount, 0);
  const activeContributions = contributions.filter(contrib => contrib.status === 'Approved').length;
  const nextPayment = contributions.find(contrib => contrib.status === 'Approved');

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
            <div className="text-2xl font-bold">ZMK {nextPayment?.nextPaymentAmount?.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-muted-foreground">
              Due on {nextPayment?.nextPaymentDate ? new Date(nextPayment.nextPaymentDate).toLocaleDateString() : 'Not scheduled'}
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Credit Score</CardTitle>
          <BarChart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{creditScore?.score || '---'}</div>
          <p className="text-xs text-muted-foreground">
            {creditScore?.status || 'Calculating'} - Last updated {creditScore?.lastUpdated ? 
              format(new Date(creditScore.lastUpdated), 'MMM dd, yyyy') : 'Never'}
          </p>
          {creditScore?.details && (
            <div className="mt-2 space-y-1">
              <Progress value={creditScore.details.monthlyConsistency} className="h-1" />
              <p className="text-xs text-muted-foreground">Payment Consistency</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


export default function  ContributionSummary() {
  const queryClient = new QueryClient()
  return (
    <>
    <QueryClientProvider client={queryClient}>
      <Summary />
    </QueryClientProvider>
    </>
  );
}
