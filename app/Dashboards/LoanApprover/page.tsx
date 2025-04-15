'use client'

import React, { useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, ChevronLeft, ChevronRight, PlusIcon } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table';
import { Loader2 } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ContributionSummary from './components/ContributionSummary';
import Overview from './OverView/page';
import Loans from './components/Loans';
import {QueryClientProvider} from "@tanstack/react-query";
import { queryClient } from '@/lib/react-query';
import Contributions from './components/Contributions';
import RoleProtection from '@/app/components/RoleProtection';
import PendingApprovalView from './components/PendingApprovalView';



const mockLoans = [
  { id: 1, categoryId: 1, name: 'Personal Loan', amount: 5000, remainingBalance: 3500, nextPayment: '2024-03-15', status: 'Active', interestRate: 5.5, duration: 24 },
  { id: 2, categoryId: 2, name: 'Business Loan', amount: 10000, remainingBalance: 8000, nextPayment: '2024-03-20', status: 'Active', interestRate: 6.0, duration: 36 },
  { id: 3, categoryId: 3, name: 'Home Improvement Loan', amount: 15000, remainingBalance: 12000, nextPayment: '2024-04-01', status: 'Pending Approval', interestRate: 4.5, duration: 48 },
];



interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  table: any;
}

function DataTable<TData, TValue>({ columns, data }: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <div className="w-full">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{' '}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// Component to display when user is not in any cooperative
function NoCooperativeView() {
  const router = useRouter();
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">Welcome to DigiPay</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">
            You are not currently a member of any cooperative. To continue, you need to either join an existing cooperative or create a new one.
          </p>
          <div className="flex flex-col space-y-3 pt-4">
            <Button 
              onClick={() => router.push('/Dashboards/Member/JoinCooperative')}
              className="w-full"
            >
              <Users className="mr-2 h-4 w-4" />
              Join a Cooperative
            </Button>
            <Button 
              onClick={() => router.push('/Dashboards/Member/CreateCooperative')}
              variant="outline"
              className="w-full"
            >
              <PlusIcon className="mr-2 h-4 w-4" />
              Create a New Cooperative
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ImprovedLoanDashboard() {
  // 1. Clerk and Router hooks
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  // 2. State hooks
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [darkMode, setDarkMode] = useState(false);
  const [userStatus, setUserStatus] = useState<string | null>(null);
  const [isInCooperative, setIsInCooperative] = useState<boolean | null>(null);
  const [hasPendingMembership, setHasPendingMembership] = useState<boolean>(false);
  const [pendingMembership, setPendingMembership] = useState<any>(null);
  const [totalLoanAmount] = useState(() =>
    mockLoans.reduce((acc, loan) => acc + loan.amount, 0)
  );

  // 3. Effects
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }
  }, [isLoaded, user, router]);

  // Check user status and cooperative membership whenever the component mounts
  // or when the user navigates back to this page
  useEffect(() => {
    const checkUserStatus = async () => {
      if (user?.id) {
        console.log('Fetching user status for Clerk User ID:', user.id);
        try {
          const response = await fetch(`/api/users?userId=${encodeURIComponent(user.id)}`);
          const data = await response.json();
          setUserStatus(data.status);
        } catch (error) {
          console.error('Error fetching user status:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
  
    checkUserStatus();
  }, [user]);

  // Check if user is in any cooperative
  useEffect(() => {
    const checkCooperativeMembership = async () => {
      if (user?.id) {
        setIsLoading(true);
        try {
          const response = await fetch('/api/member-contribution-info');
          const data = await response.json();
          
          // If we have a cooperative name, the user is in a cooperative
          setIsInCooperative(!!data.cooperativeName);
          
          // Check for pending membership in a separate API call
          const pendingResponse = await fetch('/api/member/pending-membership');
          const pendingData = await pendingResponse.json();
          
          setHasPendingMembership(pendingData.hasPendingMembership || false);
          setPendingMembership(pendingData.pendingMembership);
        } catch (error) {
          console.error('Error checking cooperative membership:', error);
          setIsInCooperative(false);
          setHasPendingMembership(false);
        } finally {
          setIsLoading(false);
        }
      }
    };

    checkCooperativeMembership();

    // Add an event listener for route changes to refresh the data
    const handleRouteChange = () => {
      checkCooperativeMembership();
    };

    // Listen for route changes
    window.addEventListener('popstate', handleRouteChange);

    // Clean up the event listener
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [user]);

  // Handle loading state
  if (!mounted || isLoading || !isLoaded || isInCooperative === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Handle unauthenticated state
  if (!user) {
    return null;
  }

  // If user has a pending membership request, show the PendingApprovalView
  if (hasPendingMembership) {
    return <PendingApprovalView 
      cooperativeName={pendingMembership?.cooperativeName || null} 
      pendingMembership={pendingMembership}
    />;
  }

  // If user is not in any cooperative, show the NoCooperativeView
  if (!isInCooperative) {
    return <NoCooperativeView />;
  }

  // Otherwise, show the regular dashboard
  return (
    <QueryClientProvider client={queryClient}>
      <RoleProtection>
        <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
          <main className="flex-1 p-8 ">
            <div className="max-w-6xl mx-auto">
              <Overview />
            </div>
          </main>
        </div>
      </RoleProtection>
    </QueryClientProvider>
  );
}