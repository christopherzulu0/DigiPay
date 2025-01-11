'use client'

import React, { useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/nextjs'; // Replace NextAuth with Clerk
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarIcon, CreditCard, DollarSign, HelpCircle, Home, Plus, Settings, User, Moon, Sun, Send, Paperclip, ChevronDown, Users, Briefcase, Bell, Download, FileText, TrendingUp, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, MoreHorizontal, BadgeCheck, PlusIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable, VisibilityState } from '@tanstack/react-table';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import Sidebar from './components/Sidebar';
import ContributionSummary from './components/ContributionSummary';
import Overview from './components/Overview';
import Loans from './components/Loans';
import {QueryClientProvider} from "@tanstack/react-query";
import { queryClient } from '@/lib/react-query';
import Payments from "@/app/Dashboards/Member/components/Payments";
import LoanApply from "@/app/Dashboards/Member/components/LoanApply";
import Profile from "@/app/Dashboards/Member/components/Profile";
import Contributions from './components/Contributions';
import Kyc from "@/app/Dashboards/Member/components/Kyc";
import Dependants from './components/Dependants';
import Accounts from "@/app/Dashboards/Member/components/Accounts";

// Mock data (same as before)
const mockUserData = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  nrcPassportNumber: '123456789',
  residentialAddress: '123 Main St, Anytown, USA',
  gender: 'Male',
  dob: '1990-01-01',
  primaryContact: '+1 (555) 123-4567',
  email: 'john.doe@example.com',
  joinedDate: '2023-01-01',
  status: 'Active',
  role: 'Member',
  avatar: '/placeholder.svg?height=40&width=40',
};

const mockLoans = [
  { id: 1, categoryId: 1, name: 'Personal Loan', amount: 5000, remainingBalance: 3500, nextPayment: '2024-03-15', status: 'Active', interestRate: 5.5, duration: 24 },
  { id: 2, categoryId: 2, name: 'Business Loan', amount: 10000, remainingBalance: 8000, nextPayment: '2024-03-20', status: 'Active', interestRate: 6.0, duration: 36 },
  { id: 3, categoryId: 3, name: 'Home Improvement Loan', amount: 15000, remainingBalance: 12000, nextPayment: '2024-04-01', status: 'Pending Approval', interestRate: 4.5, duration: 48 },
];

const mockNotifications = [
  { id: 1, message: 'Your next payment for Personal Loan is due in 3 days', type: 'warning' },
  { id: 2, message: 'New loan offer: Up to $20,000 at 4.5% APR', type: 'info' },
  { id: 3, message: 'Your Home Improvement Loan application is under review', type: 'info' },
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

export default function ImprovedLoanDashboard() {
  // 1. Clerk and Router hooks
  const { user, isLoaded } = useUser(); // Replace NextAuth with Clerk
  const { signOut } = useClerk(); // Clerk's signOut function
  const router = useRouter();

  // 2. State hooks
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [darkMode, setDarkMode] = useState(false);
  const [userStatus, setUserStatus] = useState<string | null>(null);
  const [totalLoanAmount] = useState(() =>
    mockLoans.reduce((acc, loan) => acc + loan.amount, 0)
  );

  // 3. Effects
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in'); // Redirect to sign-in if user is not authenticated
    }
  }, [isLoaded, user, router]);

  useEffect(() => {
    const checkUserStatus = async () => {
      if (user?.id) {
        console.log('Fetching user status for Clerk User ID:', user.id); // Debugging
        try {
          const response = await fetch(`/api/users/${user.id}`);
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

  // Handle loading state
  if (!mounted || isLoading || !isLoaded) {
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

  return (
      <QueryClientProvider client={queryClient}>

      <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8 overflow-auto bg-gray-100 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto">
          {/* Quick Actions */}
          <ContributionSummary />

          {/* Tabs for different sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <Overview />
            <Loans />
            <Payments />
            <LoanApply />
            <Profile />
            <Kyc/>
            <Dependants />
            <Accounts />
            {/*<CreditScore />*/}
            <Contributions />
          </Tabs>
        </div>
      </main>
    </div>
      </QueryClientProvider>
  );
}