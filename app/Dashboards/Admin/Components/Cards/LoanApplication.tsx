'use client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Skeleton } from '@/components/ui/skeleton'

export default function LoanApplication() {
  // Fetch loan applications data
  const { data: applications, isLoading } = useQuery({
    queryKey: ['loanApplications'],
    queryFn: async () => {
      const response = await axios.get('/api/loan-applications')
      return response.data
    }
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'default'
      case 'Pending':
        return 'secondary'
      case 'Rejected':
        return 'destructive'
        case 'PARTIALLY_PAID':
        return 'primary'
      default:
        return 'secondary'
    }
  }

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'Approved':
        return 100
      case 'Pending':
        return 50
      case 'Rejected':
        return 0
      default:
        return 0
    }
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-full lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-6 w-[200px] mb-2" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="ml-4 space-y-1 flex-grow">
                    <Skeleton className="h-4 w-[200px]" />
                    <Skeleton className="h-4 w-[150px]" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                  <Skeleton className="h-6 w-[80px]" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="col-span-full lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Loan Applications</CardTitle>
          <CardDescription>Latest loan applications and their status</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-8">
              {applications?.map((application) => (
                <div key={application.id} className="flex items-center">
                  <Avatar className="h-9 w-9">
                    <AvatarImage 
                      src={application.user?.image || '/placeholder.svg'} 
                      alt={`${application.user?.firstName}'s avatar`} 
                    />
                    <AvatarFallback>
                      {`${application.user?.firstName?.[0]}${application.user?.lastName?.[0]}`}
                    </AvatarFallback>
                  </Avatar>
                  <div className="ml-4 space-y-1 flex-grow">
                    <p className="text-sm font-medium leading-none">
                      {`${application.user?.firstName} ${application.user?.lastName}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      ZMW {application.amount?.toLocaleString()} - {application.loan?.name}
                    </p>
                    <Progress 
                      value={getProgressValue(application.status)} 
                      className="h-2"
                    />
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge 
                          variant={getStatusColor(application.status)}
                          className="ml-auto"
                        >
                          {application.status}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Applied: {new Date(application.applicationDate).toLocaleDateString()}</p>
                        <p>Credit Score: {application.creditScore || 'N/A'}</p>
                        <p>Risk Level: {application.riskLevel || 'N/A'}</p>
                        <p>Duration: {application.duration} months</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
