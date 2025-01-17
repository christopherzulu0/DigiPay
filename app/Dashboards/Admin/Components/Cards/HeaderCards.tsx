import React from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRightIcon, CreditCardIcon, DollarSignIcon, TrendingUpIcon, UsersIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Skeleton } from '@/components/ui/skeleton'

const StatCard = ({ title, value, icon: Icon, trend, description, color, isLoading }) => {
  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-[100px]" />
          <Skeleton className="h-4 w-4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-7 w-[100px] mb-4" />
          <Skeleton className="h-4 w-[150px]" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-4 w-[200px]" />
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="mt-4 flex items-center text-xs text-muted-foreground">
          <TrendingUpIcon className={`h-4 w-4 ${color} mr-1`} />
          {trend}
        </div>
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardFooter>
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${color.replace('text-', 'bg-')}`} />
    </Card>
  )
}

export default function HeaderCards() {
  // Fetch users data
  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await axios.get('/api/all-users')
      return response.data
    }
  })

  // Fetch loans data
  const { data: loansData, isLoading: isLoadingLoans } = useQuery({
    queryKey: ['loans'],
    queryFn: async () => {
      const response = await axios.get('/api/loans')
      return response.data
    }
  })

  // Calculate statistics
  const users = Array.isArray(usersData) ? usersData : []
  const loans = Array.isArray(loansData) ? loansData : []
  
  const activeLoans = loans.filter(loan => loan.status === 'Approved')
  const pendingLoans = loans.filter(loan => loan.status === 'Pending')
  const totalRevenue = activeLoans.reduce((sum, loan) => sum + (loan.amount || 0), 0)
  
  // Calculate month-over-month changes
  const currentDate = new Date()
  const lastMonthDate = new Date()
  lastMonthDate.setMonth(lastMonthDate.getMonth() - 1)

  const newUsersThisMonth = users.filter(user => 
    new Date(user.joinedDate) > lastMonthDate
  ).length

  const newLoansThisMonth = activeLoans.filter(loan => 
    new Date(loan.applicationDate) > lastMonthDate
  ).length

  const lastMonthRevenue = activeLoans
    .filter(loan => new Date(loan.applicationDate) <= lastMonthDate)
    .reduce((sum, loan) => sum + (loan.amount || 0), 0)

  const revenueChange = lastMonthRevenue ? 
    ((totalRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : 
    '0'

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Users"
        value={users.length}
        icon={UsersIcon}
        trend={`+${newUsersThisMonth} from last month`}
        description="Total number of registered users"
        color="text-blue-500"
        isLoading={isLoadingUsers}
      />
      <StatCard
        title="Active Loans"
        value={activeLoans.length}
        icon={CreditCardIcon}
        trend={`+${newLoansThisMonth} from last month`}
        description="Number of currently active loans"
        color="text-green-500"
        isLoading={isLoadingLoans}
      />
      <StatCard
        title="Total Revenue"
        value={`ZMW ${totalRevenue.toLocaleString()}`}
        icon={DollarSignIcon}
        trend={`${revenueChange}% from last month`}
        description="Total revenue from approved loans"
        color="text-yellow-500"
        isLoading={isLoadingLoans}
      />
      <StatCard
        title="Pending Applications"
        value={pendingLoans.length}
        icon={ArrowRightIcon}
        trend={`${pendingLoans.length} awaiting review`}
        description="Number of loan applications awaiting approval"
        color="text-purple-500"
        isLoading={isLoadingLoans}
      />
    </div>
  )
}
