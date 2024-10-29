'use client'

import React,{useState} from 'react'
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
import { CheckCircleIcon, ChevronDownIcon, DownloadIcon, EditIcon, EyeIcon, LockIcon, MoreHorizontalIcon, PlusIcon, SearchIcon, ShieldIcon, TrashIcon, UserIcon, UsersIcon, XCircleIcon } from 'lucide-react'
import { Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { DateRange } from 'react-day-picker'
import { subDays } from 'date-fns'


// Mock data for users
const users = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 10:30', location: 'New York', verificationStatus: 'Verified', twoFAEnabled: true },
    { id: 2, name: 'Bob Williams', email: 'bob@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-14 15:45', location: 'Los Angeles', verificationStatus: 'Pending', twoFAEnabled: false },
    { id: 3, name: 'Carol Davis', email: 'carol@example.com', role: 'Manager', status: 'Inactive', lastLogin: '2023-05-10 09:15', location: 'Chicago', verificationStatus: 'Verified', twoFAEnabled: true },
    { id: 4, name: 'David Miller', email: 'david@example.com', role: 'User', status: 'Active', lastLogin: '2023-05-13 14:20', location: 'Houston', verificationStatus: 'Rejected', twoFAEnabled: false },
    { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active', lastLogin: '2023-05-15 11:00', location: 'Miami', verificationStatus: 'Verified', twoFAEnabled: true },
  ];

  // Mock data for user activity
const userActivityData = [
    { date: '2023-05-10', logins: 120, transactions: 45, support: 5 },
    { date: '2023-05-11', logins: 135, transactions: 52, support: 3 },
    { date: '2023-05-12', logins: 128, transactions: 48, support: 7 },
    { date: '2023-05-13', logins: 142, transactions: 60, support: 4 },
    { date: '2023-05-14', logins: 150, transactions: 55, support: 6 },
    { date: '2023-05-15', logins: 160, transactions: 58, support: 2 },
  ];
  
  // Mock data for user roles
  const userRolesData = [
    { name: 'Admin', value: 15 },
    { name: 'Manager', value: 30 },
    { name: 'User', value: 200 },
  ];

  // Mock data for loan applications
const loanApplications = [
    { id: 1, name: 'Alice Johnson', amount: 8000, status: 'Pending', date: '2023-05-15', creditRating: 'Good', location: 'New York', type: 'Personal', risk: 'Medium' },
    { id: 2, name: 'Bob Williams', amount: 15000, status: 'Approved', date: '2023-05-14', creditRating: 'Excellent', location: 'Los Angeles', type: 'Business', risk: 'Low' },
    { id: 3, name: 'Carol Davis', amount: 5500, status: 'Rejected', date: '2023-05-13', creditRating: 'Poor', location: 'Chicago', type: 'Education', risk: 'High' },
    { id: 4, name: 'David Miller', amount: 12000, status: 'Pending', date: '2023-05-12', creditRating: 'Fair', location: 'Houston', type: 'Home', risk: 'Medium' },
    { id: 5, name: 'Eva Martinez', amount: 20000, status: 'Approved', date: '2023-05-11', creditRating: 'Good', location: 'Miami', type: 'Business', risk: 'Low' },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const itemsPerPage = 5;


export default function Users() {
    const [isAddUserOpen, setIsAddUserOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [sortColumn, setSortColumn] = useState('date');
    const [currentPage, setCurrentPage] = useState(1);
    const [filterType, setFilterType] = useState('all');
    const [amountRange, setAmountRange] = useState([0, 30000]);
    const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: subDays(new Date(), 30), to: new Date() });
    const [isUserDetailsOpen, setIsUserDetailsOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null)



    const filteredApplications = loanApplications.filter(app => 
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (filterStatus === 'all' || app.status.toLowerCase() === filterStatus.toLowerCase()) &&
        (filterType === 'all' || app.type.toLowerCase() === filterType.toLowerCase()) &&
        app.amount >= amountRange[0] && app.amount <= amountRange[1] &&
        (!dateRange?.from || new Date(app.date) >= dateRange.from) &&
        (!dateRange?.to || new Date(app.date) <= dateRange.to)
      )


    const sortedApplications = [...filteredApplications].sort((a, b) => {
        if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
        if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
        return 0
      })
    
    const pageCount = Math.ceil(sortedApplications.length / itemsPerPage);

    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (filterRole === 'all' || user.role.toLowerCase() === filterRole.toLowerCase()) &&
        (filterStatus === 'all' || user.status.toLowerCase() === filterStatus.toLowerCase())
      )

    const sortedUsers = [...filteredUsers].sort((a, b) => {
        if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
        if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
        return 0
      })


    const paginatedUsers = sortedUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      )

    const exportUserData = () => {
        // Implement export functionality here
        console.log("Exporting user data...")
      }

  return (
    <>
    <TabsContent value="users" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-bold">User Management</h2>
                  <div className="flex space-x-2">
                    <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <PlusIcon className="mr-2 h-4 w-4" />
                          Add New User
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Add New User</DialogTitle>
                          <DialogDescription>
                            Fill out the form below to add a new user to the system.
                          </DialogDescription>
                        </DialogHeader>
                        <form className="space-y-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                              Name
                            </Label>
                            <Input id="name" className="col-span-3" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">
                              Email
                            </Label>
                            <Input id="email" type="email" className="col-span-3" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">
                              Role
                            </Label>
                            <Select>
                              <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="manager">Manager</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </form>
                        <DialogFooter>
                          <Button type="submit" onClick={() => setIsAddUserOpen(false)}>Add User</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button variant="outline" onClick={exportUserData}>
                      <DownloadIcon className="mr-2 h-4 w-4" />
                      Export Data
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{users.length}</div>
                      <p className="text-xs text-muted-foreground">
                        +2 from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{users.filter(user => user.status === 'Active').length}</div>
                      <p className="text-xs text-muted-foreground">
                        +1 from last week
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Verified Users</CardTitle>
                      <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{users.filter(user => user.verificationStatus === 'Verified').length}</div>
                      <p className="text-xs text-muted-foreground">
                        +3 from last month
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">2FA Enabled</CardTitle>
                      <ShieldIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{users.filter(user => user.twoFAEnabled).length}</div>
                      <p className="text-xs text-muted-foreground">
                        +2 from last week
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>User Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={userActivityData}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="logins" stroke="#8884d8" />
                        <Line type="monotone" dataKey="transactions" stroke="#82ca9d" />
                        <Line type="monotone" dataKey="support" stroke="#ffc658" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>User Roles Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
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
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent User Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-4">
                          {users.map(user => (
                            <div key={user.id} className="flex items-center">
                              <Avatar className="h-9 w-9">
                                <AvatarImage src={`/avatars/${user.id}.png`} alt="Avatar" />
                                <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                              </Avatar>
                              <div className="ml-4 space-y-1">
                                <p className="text-sm font-medium leading-none">{user.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Last login: {user.lastLogin}
                                </p>
                              </div>
                              <div className="ml-auto font-medium">
                                <Badge variant={user.status === 'Active' ? 'success' : 'destructive'}>
                                  {user.status}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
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
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="user">User</SelectItem>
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
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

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
                                onClick={() => handleSort('name')}
                              >
                                Name
                                {sortColumn === 'name' && (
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
                              <TableCell className="font-medium">{user.name}</TableCell>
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
                                    <DropdownMenuItem>
                                      <EditIcon className="mr-2 h-4 w-4" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <LockIcon className="mr-2 h-4 w-4" />
                                      Reset Password
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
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
                            // setItemsPerPage(Number(value))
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
                          <div className="col-span-3">{selectedUser.name}</div>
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
                          <Label className="text-right font-medium">Last Login:</Label>
                          <div className="col-span-3">{selectedUser.lastLogin}</div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label className="text-right font-medium">Location:</Label>
                          <div className="col-span-3">{selectedUser.location}</div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label className="text-right font-medium">Verification Status:</Label>
                          <div className="col-span-3">
                            <Badge variant={selectedUser.verificationStatus === 'Verified' ? 'success' : selectedUser.verificationStatus === 'Pending' ? 'default' : 'destructive'}>
                              {selectedUser.verificationStatus}
                            </Badge>
                          </div>
                        </div>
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

                {selectedUsers.length > 0 && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          {selectedUsers.length} user(s) selected
                        </p>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleBulkAction('activate')}>
                            <CheckIcon className="mr-2 h-4 w-4" />
                            Activate
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleBulkAction('deactivate')}>
                            <XIcon className="mr-2 h-4 w-4" />
                            Deactivate
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleBulkAction('delete')}>
                            <TrashIcon className="mr-2 h-4 w-4" />
                            Delete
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
