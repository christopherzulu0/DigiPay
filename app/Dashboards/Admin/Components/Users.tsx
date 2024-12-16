'use client'

import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Tooltip } from '@/components/ui/tooltip'
import { CheckCircleIcon, ChevronDownIcon, DownloadIcon, EditIcon, EyeIcon, LockIcon, MoreHorizontalIcon, PlusIcon, SearchIcon, ShieldIcon, TrashIcon, UserIcon, UsersIcon, XCircleIcon, Loader2 } from 'lucide-react'
import { Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

// Define the User type based on your Prisma schema
type User = {
  id: number;
  memberId: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'MEMBER' | 'ADMIN' | 'KYC_APPROVER' | 'LOAN_APPROVER' | 'CONTRIBUTION_APPROVER';
  status: string;
  joinedDate: string;
  lastLogin?: string;
  location?: string;
  verificationStatus?: string;
  twoFAEnabled?: boolean;
};

// Mock data for user activity
const userActivityData = [
  { date: '2023-05-10', logins: 120, transactions: 45, support: 5 },
  { date: '2023-05-11', logins: 135, transactions: 52, support: 3 },
  { date: '2023-05-12', logins: 128, transactions: 48, support: 7 },
  { date: '2023-05-13', logins: 142, transactions: 60, support: 4 },
  { date: '2023-05-14', logins: 150, transactions: 55, support: 6 },
  { date: '2023-05-15', logins: 160, transactions: 58, support: 2 },
];



const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const fetchUsers = async (): Promise<User[]> => {
  const response = await fetch('/api/all-users');
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

const createUser = async (userData: Partial<User>): Promise<User> => {
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

const updateUser = async ({ id, ...userData }: Partial<User>): Promise<User> => {
  const response = await fetch(`/api/all-users/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

const deleteUser = async (id: number): Promise<void> => {
  const response = await fetch(`/api/users/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
};

const resetPassword = async (id: number): Promise<void> => {
  const response = await fetch(`/api/all-users/${id}/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to reset password');
  }
  
  const data = await response.json();
  return data;
};

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-4">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )
}

export default function Users() {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [sortColumn, setSortColumn] = useState<keyof User>('joinedDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [resettingPasswordFor, setResettingPasswordFor] = useState<User | null>(null);
  const [isOverviewLoading, setIsOverviewLoading] = useState(true);
  const [isActivityChartLoading, setIsActivityChartLoading] = useState(true);
  const [isRolesChartLoading, setIsRolesChartLoading] = useState(true);
  const [isRecentActivityLoading, setIsRecentActivityLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(true);

  const queryClient = useQueryClient();

  const { data: users = [], isLoading, isError, error } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    onSuccess: (data) => {
      console.log('Fetched users:', data);
      // Set loading states to false when data is fetched
      setIsOverviewLoading(false);
      setIsActivityChartLoading(false);
      setIsRolesChartLoading(false);
      setIsRecentActivityLoading(false);
      setIsTableLoading(false);
    },
    onError: (err) => {
      console.error('Error fetching users:', err);
      // Set loading states to false on error
      setIsOverviewLoading(false);
      setIsActivityChartLoading(false);
      setIsRolesChartLoading(false);
      setIsRecentActivityLoading(false);
      setIsTableLoading(false);
    }
  });

  // Add this near the top of your component to debug
  console.log('Current users state:', users)
  console.log('Loading:', isLoading)
  console.log('Error:', isError)

  const createUserMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddUserOpen(false);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsEditUserOpen(false);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsResetPasswordOpen(false);
      console.log('Password reset successful');
    },
    onError: (error) => {
      console.error('Failed to reset password:', error);
    },
  });

  const itemsPerPage = 5;

  const filteredUsers = Array.isArray(users) ? users.filter(user => 
    (user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterRole === 'all' || user.role === filterRole) &&
    (filterStatus === 'all' || user.status === filterStatus)
  ) : [];

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1;
    if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const pageCount = Math.ceil(sortedUsers.length / itemsPerPage);

  const handleSort = (column: keyof User) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleUserSelection = (userId: number) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete') => {
    for (const userId of selectedUsers) {
      if (action === 'delete') {
        await deleteUserMutation.mutateAsync(userId);
      } else {
        await updateUserMutation.mutateAsync({ 
          id: userId, 
          status: action === 'activate' ? 'APPROVED' : 'REJECTED' 
        });
      }
    }
    setSelectedUsers([]);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
        <span className="ml-2 text-lg">Loading users...</span>
      </div>
    );
  }
  if (isError) return <div>Error fetching users</div>;

  const exportUserData = () => {
    // Implement export functionality here
    console.log("Exporting user data...")
  }

  const userRolesData = Array.isArray(users) ? [
    { name: 'MEMBER', value: users.filter(user => user.role === 'MEMBER').length },
    { name: 'ADMIN', value: users.filter(user => user.role === 'ADMIN').length },
    { name: 'KYC_APPROVER', value: users.filter(user => user.role === 'KYC_APPROVER').length },
    { name: 'LOAN_APPROVER', value: users.filter(user => user.role === 'LOAN_APPROVER').length },
    { name: 'CONTRIBUTION_APPROVER', value: users.filter(user => user.role === 'CONTRIBUTION_APPROVER').length },
  ] : [];

  return (
    <>
      <TabsContent value="users" className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold">User Management</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {isOverviewLoading ? (
            Array(4).fill(0).map((_, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <UsersIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{Array.isArray(users) ? users.length : 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {Array.isArray(users) ? users.filter(user => user.status === 'ACTIVE').length : 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Verified Users</CardTitle>
                  <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {Array.isArray(users) ? users.filter(user => user.verificationStatus === 'Verified').length : 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">2FA Enabled</CardTitle>
                  <ShieldIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {Array.isArray(users) ? users.filter(user => user.twoFAEnabled).length : 0}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {isActivityChartLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={userActivityData}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="logins" stroke="#8884d8" name="Logins" />
                  <Line type="monotone" dataKey="transactions" stroke="#82ca9d" name="Transactions" />
                  <Line type="monotone" dataKey="support" stroke="#ffc658" name="Support Tickets" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>User Roles Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {isRolesChartLoading ? (
                <div className="flex items-center justify-center h-[300px]">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={userRolesData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {userRolesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent User Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {isRecentActivityLoading ? (
                <div className="flex items-center justify-center h-[300px]">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {Array.isArray(users) ? users.slice(0, 5).map(user => (
                      <div key={user.id} className="flex items-center">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={`/avatars/${user.id}.png`} alt="Avatar" />
                          <AvatarFallback>{user.firstName[0]}{user.lastName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="ml-4 space-y-1">
                          <p className="text-sm font-medium leading-none">{user.firstName} {user.lastName}</p>
                          <p className="text-sm text-muted-foreground">
                            Last login: {user.lastLogin || 'N/A'}
                          </p>
                        </div>
                        <div className="ml-auto font-medium">
                          <Badge variant={user.status === 'ACTIVE' ? 'success' : 'destructive'}>
                            {user.status}
                          </Badge>
                        </div>
                      </div>
                    )) : (
                      <div>No recent activity</div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>User List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 mb-4">
              <div className="flex-1">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="role-filter">Role</Label>
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger id="role-filter">
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="MEMBER">MEMBER</SelectItem>
                    <SelectItem value="ADMIN">ADMIN</SelectItem>
                    <SelectItem value="KYC_APPROVER">KYC APPROVER</SelectItem>
                    <SelectItem value="LOAN_APPROVER">LOAN APPROVER</SelectItem>
                    <SelectItem value="CONTRIBUTION_APPROVER">CONTRIBUTION APPROVER</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status-filter">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger id="status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isTableLoading ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[40px]">
                          <Checkbox
                            checked={selectedUsers.length === paginatedUsers.length}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedUsers(paginatedUsers.map(user => user.id))
                              } else {
                                setSelectedUsers([])
                              }
                            }}
                          />
                        </TableHead>
                        <TableHead className="w-[150px]">
                          <Button
                            variant="ghost"
                            onClick={() => handleSort('firstName')}
                          >
                            Name
                            {sortColumn === 'firstName' && (
                              <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort('email')}
                          >
                            Email
                            {sortColumn === 'email' && (
                              <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort('role')}
                          >
                            Role
                            {sortColumn === 'role' && (
                              <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>
                          <Button
                            variant="ghost"
                            onClick={() => handleSort('status')}
                          >
                            Status
                            {sortColumn === 'status' && (
                              <ChevronDownIcon className={`ml-2 h-4 w-4 ${sortDirection === 'desc' ? 'transform rotate-180' : ''}`} />
                            )}
                          </Button>
                        </TableHead>
                        <TableHead>2FA</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedUsers.map(user => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onCheckedChange={() => handleUserSelection(user.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.role}</TableCell>
                          <TableCell>
                            <Badge variant={user.status === 'Active' ? 'success' : 'destructive'}>
                              {user.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.twoFAEnabled ? (
                              <CheckCircleIcon className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircleIcon className="h-5 w-5 text-red-500" />
                            )}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <MoreHorizontalIcon className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  setSelectedUser(user)
                                  setIsUserDetailsOpen(true)
                                }}>
                                  <EyeIcon className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setEditingUser(user)
                                  setIsEditUserOpen(true)
                                }}>
                                  <EditIcon className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setResettingPasswordFor(user)
                                  setIsResetPasswordOpen(true)
                                }}>
                                  <LockIcon className="mr-2 h-4 w-4" />
                                  Reset Password
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => deleteUserMutation.mutate(user.id)}>
                                  <TrashIcon className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex items-center justify-between space-x-2 py-4">
                  <div className="flex-1 text-sm text-muted-foreground">
                    {selectedUsers.length} of {sortedUsers.length} row(s) selected.
                  </div>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium">Rows per page</p>
                    <Select
                      value={`${itemsPerPage}`}
                      onValueChange={(value) => {
                        setCurrentPage(1)
                        // Note: itemsPerPage is not being updated here. You might want to add state for this if needed.
                      }}
                    >
                      <SelectTrigger className="h-8 w-[70px]">
                        <SelectValue placeholder={itemsPerPage} />
                      </SelectTrigger>
                      <SelectContent side="top">
                        {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                          <SelectItem key={pageSize} value={`${pageSize}`}>
                            {pageSize}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex w-[100px] items-center justify-center text-sm font-medium">
                    Page {currentPage} of {pageCount}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === pageCount}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Dialog open={isUserDetailsOpen} onOpenChange={setIsUserDetailsOpen}>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
            </DialogHeader>
            
            {selectedUser && (
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">Name:</Label>
                  <div className="col-span-3">{selectedUser.firstName} {selectedUser.lastName}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">Email:</Label>
                  <div className="col-span-3">{selectedUser.email}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">Role:</Label>
                  <div className="col-span-3">{selectedUser.role}</div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">Status:</Label>
                  <div className="col-span-3">
                    <Badge variant={selectedUser.status === 'Active' ? 'success' : 'destructive'}>
                      {selectedUser.status}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">Joined Date:</Label>
                  <div className="col-span-3">{selectedUser.joinedDate}</div>
                </div>
                {selectedUser.lastLogin && (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right font-medium">Last Login:</Label>
                    <div className="col-span-3">{selectedUser.lastLogin}</div>
                  </div>
                )}
                {selectedUser.location && (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right font-medium">Location:</Label>
                    <div className="col-span-3">{selectedUser.location}</div>
                  </div>
                )}
                {selectedUser.verificationStatus && (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right font-medium">Verification Status:</Label>
                    <div className="col-span-3">
                      <Badge variant={selectedUser.verificationStatus === 'Verified' ? 'success' : 'destructive'}>
                        {selectedUser.verificationStatus}
                      </Badge>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right font-medium">2FA Enabled:</Label>
                  <div className="col-span-3">
                    {selectedUser.twoFAEnabled ? (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircleIcon className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setIsUserDetailsOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Make changes to the user's information here.
              </DialogDescription>
            </DialogHeader>
            {editingUser && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                updateUserMutation.mutate({
                  id: editingUser.id,
                  firstName: formData.get('firstName') as string,
                  lastName: formData.get('lastName') as string,
                  email: formData.get('email') as string,
                  role: formData.get('role') as User['role'],
                  status: formData.get('status') as string,
                });
              }} className="space-y-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="editFirstName" className="text-right">First Name</Label>
                  <Input id="editFirstName" name="firstName" defaultValue={editingUser.firstName} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="editLastName" className="text-right">Last Name</Label>
                  <Input id="editLastName" name="lastName" defaultValue={editingUser.lastName} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="editEmail" className="text-right">Email</Label>
                  <Input id="editEmail" name="email" type="email" defaultValue={editingUser.email} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="editRole" className="text-right">Role</Label>
                  <Select name="role" defaultValue={editingUser.role}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBER">MEMBER</SelectItem>
                      <SelectItem value="ADMIN">ADMIN</SelectItem>
                      <SelectItem value="KYC_APPROVER">KYC APPROVER</SelectItem>
                      <SelectItem value="LOAN_APPROVER">LOAN APPROVER</SelectItem>
                      <SelectItem value="CONTRIBUTION_APPROVER">CONTRIBUTION APPROVER</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="editStatus" className="text-right">Status</Label>
                  <Select name="status" defaultValue={editingUser.status}>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={updateUserMutation.isPending}>
                    {updateUserMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Changes...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={isResetPasswordOpen} onOpenChange={setIsResetPasswordOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Reset Password</DialogTitle>
              <DialogDescription>
                This will reset the user's password and send them an email with temporary login credentials.
                Are you sure you want to continue?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsResetPasswordOpen(false)}
                disabled={resetPasswordMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (resettingPasswordFor) {
                    resetPasswordMutation.mutate(resettingPasswordFor.id);
                  }
                }}
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  'Reset Password'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {selectedUsers.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {selectedUsers.length} user(s) selected
                </p>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleBulkAction('activate')}
                    disabled={updateUserMutation.isPending}
                  >
                    {updateUserMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Activate'
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleBulkAction('deactivate')}
                    disabled={updateUserMutation.isPending}
                  >
                    {updateUserMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Deactivate'
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleBulkAction('delete')}
                    disabled={deleteUserMutation.isPending}
                  >
                    {deleteUserMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Delete'
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </>
  )
}

