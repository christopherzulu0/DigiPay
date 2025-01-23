'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format, set } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CalendarIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { toast, useToast } from '@/hooks/use-toast'
import { useUploadThing } from "@/lib/uploadthing"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import BottomNavigation from '../components/BottomNavigation'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'
import ContributionSummary from '../components/ContributionSummary'
import RoleProtection from '@/app/components/RoleProtection'

// Create a client
const queryClient = new QueryClient()

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  primaryContact: string;
  residentialAddress: string;
  nrcPassportImage?: string;
  avatar?: string;
  dob: string | Date;
  gender: string;
  nrcPassportNumber: string;
}

interface TransactionType {
  id: number;
  name: string;
}

interface Transaction {
  id: number;
  transactionDate: string;
  description: string;
  amount: number;
  referenceNumber: string;
  transactionType: TransactionType;
  user: {
    email: string;
  };
}

interface Loan {
  id: number;
  name: string;
}

interface LoanApplication {
  id: number;
  amount: number;
  status: string;
  amountApproved?: number;
  repaid?: number;
  loan: {
    id: number;
    name: string;
  };
  user: {
    email: string;
    firstName: string;
    lastName: string;
  };
  creditRating?: {
    ratingLevel: string;
  };
}

// Define the form schema
const profileFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  primaryContact: z.string().min(10, "Phone number must be at least 10 characters"),
  residentialAddress: z.string().min(5, "Address must be at least 5 characters"),
  dob: z.date({
    required_error: "Date of birth is required",
  }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

function ProfileDashboardContent() {
  const [isEditing, setIsEditing] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [avatar, setAvatar] = useState<string>('');
  const [nrcPassportImage, setNrcPassportImage] = useState<string>('');

  const { user } = useUser()
  const { toast } = useToast()

  const queryClient = useQueryClient()

  // Query to get the database user
  const { data: dbUser, isLoading: isLoadingDbUser } = useQuery({
    queryKey: ['dbUser', user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error('Not authenticated')
      const { data } = await axios.get('/api/user/db-profile')
      return data
    },
    enabled: !!user?.id,
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to load user profile',
        variant: 'destructive',
      })
    }
  })

  const { data: transactions, isLoading: isLoadingTransactions } = useQuery({
    queryKey: ['transactions', user?.id],
    queryFn: () => fetchAccountTransactions(user?.id!),
    enabled: !!user?.id
  });

  const { data: loanApplications, isLoading: isLoadingLoans } = useQuery({
    queryKey: ['loans', user?.id],
    queryFn: () => fetchLoanApplications(user?.id!),
    enabled: !!user?.id
  });

  // Upload hooks
  const { startUpload, isUploading } = useUploadThing("dependentDocument", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setNrcPassportImage(res[0].url);
        toast({
          title: "Success",
          description: "File uploaded successfully",
        });
      }
    },
    onUploadError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload file",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to upload files",
        variant: "destructive",
      });
      return;
    }

    try {
      await startUpload([file]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      });
    }
  };

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      primaryContact: "",
      residentialAddress: "",
      dob: undefined,
    },
  });

  // Add this useEffect to update form values when dbUser changes
  useEffect(() => {
    if (dbUser) {
      form.reset({
        firstName: dbUser.firstName,
        lastName: dbUser.lastName,
        email: dbUser.email,
        primaryContact: dbUser.primaryContact,
        residentialAddress: dbUser.residentialAddress,
        dob: dbUser.dob ? new Date(dbUser.dob) : undefined,
      });
      setAvatar(dbUser.avatar || '');
      setNrcPassportImage(dbUser.nrcPassportImage || '');
    }
  }, [dbUser, form]);

  // Update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      const response = await axios.put('/api/user/db-profile', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dbUser', user?.id] });
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ProfileFormValues) => {
    await updateProfileMutation.mutateAsync(data);
  };

  // Loading and error states
  if (isLoadingDbUser || isLoadingTransactions || isLoadingLoans) {
    return <SkeletonLoader/>
  }

 

  const userInitials = dbUser?.firstName && dbUser?.lastName
      ? `${dbUser.firstName[0]}${dbUser.lastName[0]}`
      : 'U';

  return (
    <>
      <div className='flex flex-col min-h-screen px-4 sm:px-6 lg:px-8 pb-20'>
        <main className="w-full max-w-4xl mx-auto py-6 space-y-6">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>
            <TabsContent value="profile">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <CardTitle className="text-xl sm:text-2xl">Profile Information</CardTitle>
                    <Button variant="outline" onClick={() => {
                      if (isEditing) {
                        form.reset();
                      }
                      setIsEditing(!isEditing);
                    }}>
                      {isEditing ? 'Cancel' : 'Edit Profile'}
                    </Button>
                  </div>
                </CardHeader>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="flex flex-col items-center space-y-2 sm:col-span-2">
                        <Avatar className="h-24 w-24">
                          <AvatarImage src={avatar} alt="Profile picture" />
                          <AvatarFallback>{userInitials}</AvatarFallback>
                        </Avatar>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          {...form.register("firstName")}
                          readOnly={!isEditing}
                          className={cn(form.formState.errors.firstName && "border-red-500")}
                        />
                        {form.formState.errors.firstName && (
                          <p className="text-sm text-red-500">{form.formState.errors.firstName.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          {...form.register("lastName")}
                          readOnly={!isEditing}
                          className={cn(form.formState.errors.lastName && "border-red-500")}
                        />
                        {form.formState.errors.lastName && (
                          <p className="text-sm text-red-500">{form.formState.errors.lastName.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          {...form.register("email")}
                          type="email"
                          readOnly={!isEditing}
                          className={cn(form.formState.errors.email && "border-red-500")}
                        />
                        {form.formState.errors.email && (
                          <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="primaryContact">Phone</Label>
                        <Input
                          {...form.register("primaryContact")}
                          readOnly={!isEditing}
                          className={cn(form.formState.errors.primaryContact && "border-red-500")}
                        />
                        {form.formState.errors.primaryContact && (
                          <p className="text-sm text-red-500">{form.formState.errors.primaryContact.message}</p>
                        )}
                      </div>

                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="residentialAddress">Address</Label>
                        <Textarea
                          {...form.register("residentialAddress")}
                          readOnly={!isEditing}
                          className={cn(form.formState.errors.residentialAddress && "border-red-500")}
                        />
                        {form.formState.errors.residentialAddress && (
                          <p className="text-sm text-red-500">{form.formState.errors.residentialAddress.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dob">Date of Birth</Label>
                        <Controller
                          control={form.control}
                          name="dob"
                          render={({ field }) => {
                            const currentDate = field.value || new Date();
                            return (
                              <div className="grid gap-2">
                                {isEditing ? (
                                  <>
                                    <div className="grid grid-cols-2 gap-2">
                                      <Select
                                        value={currentDate.getMonth().toString()}
                                        onValueChange={(month) => {
                                          const newDate = set(currentDate, { month: parseInt(month) });
                                          field.onChange(newDate);
                                        }}
                                      >
                                        <SelectTrigger>
                                          <SelectValue>
                                            {format(currentDate, "MMMM")}
                                          </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                          {Array.from({ length: 12 }, (_, i) => (
                                            <SelectItem key={i} value={i.toString()}>
                                              {format(new Date(2000, i), "MMMM")}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>

                                      <Select
                                        value={currentDate.getFullYear().toString()}
                                        onValueChange={(year) => {
                                          const newDate = set(currentDate, { year: parseInt(year) });
                                          field.onChange(newDate);
                                        }}
                                      >
                                        <SelectTrigger>
                                          <SelectValue>{currentDate.getFullYear()}</SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                          {Array.from(
                                            { length: new Date().getFullYear() - 1900 + 1 },
                                            (_, i) => new Date().getFullYear() - i
                                          ).map((year) => (
                                            <SelectItem key={year} value={year.toString()}>
                                              {year}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <Calendar
                                      mode="single"
                                      selected={field.value}
                                      onSelect={field.onChange}
                                      month={currentDate}
                                      disabled={(date) =>
                                        date > new Date() || date < new Date("1900-01-01")
                                      }
                                      initialFocus
                                      showOutsideDays={false}
                                    />
                                  </>
                                ) : (
                                  <div className="p-2 bg-muted rounded-md">
                                    {format(currentDate, "MMMM d, yyyy")}
                                  </div>
                                )}
                              </div>
                            );
                          }}
                        />
                        {form.formState.errors.dob && (
                          <p className="text-sm text-red-500">{form.formState.errors.dob.message}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end p-4 sm:p-6">
                    {isEditing && (
                      <Button
                        type="submit"
                        disabled={updateProfileMutation.isPending}
                      >
                        {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    )}
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
            <TabsContent value="transactions">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-xl sm:text-2xl">Recent Transactions</CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 overflow-x-auto">
                  <div className="min-w-[600px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Transaction Type</TableHead>
                          <TableHead>Reference Number</TableHead>
                          <TableHead>Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions?.map((transaction) => (
                          <TableRow key={transaction.id}>
                            <TableCell>
                              {transaction.transactionDate ? format(new Date(transaction.transactionDate), 'MMM dd, yyyy') : 'N/A'}
                            </TableCell>
                            <TableCell>{transaction.transactionType?.name || 'N/A'}</TableCell>
                            <TableCell>{transaction.referenceNumber || 'N/A'}</TableCell>
                            <TableCell className={transaction.amount > 0 ? "text-green-600" : "text-red-600"}>
                              ZMW {transaction.amount ? Math.abs(transaction.amount).toFixed(2) : '0.00'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="security">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-xl sm:text-2xl">Security Settings</CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <Label htmlFor="two-factor">Two-Factor Authentication</Label>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                      </div>
                      <Switch id="two-factor" />
                    </div>
                    <Button variant="outline">Change Password</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}

// Move these functions outside the component
const fetchAccountTransactions = async (userId: string): Promise<Transaction[]> => {
  if (!userId) throw new Error('User ID is required');
  const { data } = await axios.get(`/api/account-transactions`);
  return data;
}

const fetchLoanApplications = async (userId: string): Promise<LoanApplication[]> => {
  if (!userId) throw new Error('User ID is required');
  const { data } = await axios.get(`/api/loan-applications`);
  return data;
}

export default function Profile() {
  return (
    <QueryClientProvider client={queryClient}>
      <RoleProtection>
        <ProfileDashboardContent />
      </RoleProtection>
    </QueryClientProvider>
  )
}

