'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CreditCard, Users, FileText, TrendingUp, PlusCircle, AlertCircle, Bell, Settings, LogOut, ChevronDown, CalendarIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { toast, useToast } from '@/hooks/use-toast'
import { useUploadThing } from "@/lib/uploadthing";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";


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
  date: string;
  description: string;
  amount: number;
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
  loanName: string;
  amountRequested: number;
  status: string;
  amountApproved?: number;
  repaid?: number;
  loan: Loan;
  user: {
    email: string;
  };
}

interface Dependent {
  id?: number;
  firstName: string;
  lastName: string;
  dependentMemberId?: string;
  nrcPassportBirthRecordNumber: string;
  nrcPassportBirthRecordImage?: string;
  relationship: string;
  residentialAddress: string;
  gender: string;
  dob: Date | null;
  primaryContact?: string;
  email?: string;
  userId?: number;
}

interface NewDependent {
  nrcPassportBirthRecordImage?: string;
  firstName: string;
  lastName: string;
  relationship: string;
  nrcPassportBirthRecordNumber: string;
  residentialAddress: string;
  gender: string;
  dob: Date | null;
  primaryContact?: string;
  email?: string;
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
  const [isAddingDependent, setIsAddingDependent] = useState(false);
  const [newDependent, setNewDependent] = useState<NewDependent>({
    firstName: '',
    lastName: '',
    relationship: '',
    nrcPassportBirthRecordNumber: '',
    residentialAddress: '',
    gender: '',
    dob: null,
    primaryContact: '',
    email: '',
  });
  const [date, setDate] = useState<Date | null>(null);
  const [avatar, setAvatar] = useState<string>('');
  const [nrcPassportImage, setNrcPassportImage] = useState<string>('');

  const { data: session, status } = useSession()
  const userEmail = session?.user?.email
  const queryClient = useQueryClient()

  // Query and mutation hooks
  const { 
    data: userData,
    isLoading: isLoadingUser,
    error: userError
  } = useQuery({
    queryKey: ['user', userEmail],
    queryFn: () => fetchUserData(userEmail!),
    enabled: !!userEmail && status === 'authenticated'
  });

  useEffect(() => {
    if (userData) {
      setAvatar(userData?.avatar || '');
      setNrcPassportImage(userData?.nrcPassportImage || '');
    }
  }, [userData]);

  const { data: transactions, isLoading: isLoadingTransactions } = useQuery({
    queryKey: ['transactions', userEmail],
    queryFn: () => fetchAccountTransactions(userEmail!),
    enabled: !!userEmail
  });

  const { data: loanApplications, isLoading: isLoadingLoans } = useQuery({
    queryKey: ['loans', userEmail],
    queryFn: () => fetchLoanApplications(userEmail!),
    enabled: !!userEmail
  });

  const { data: dependents, isLoading: isLoadingDependents } = useQuery({
    queryKey: ['dependents', userEmail],
    queryFn: () => fetchDependents(userEmail!),
    enabled: !!userEmail
  });

  const addDependentMutation = useMutation({
    mutationFn: (newDependent: Omit<Dependent, 'id' | 'userId' | 'dependentMemberId'>) =>
      axios.post('/api/dependants', newDependent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dependents', userEmail] });
      setIsAddingDependent(false);
      setNewDependent({
        firstName: '',
        lastName: '',
        relationship: '',
        nrcPassportBirthRecordNumber: '',
        nrcPassportBirthRecordImage: '',
        residentialAddress: '',
        gender: '',
        dob: null,
        primaryContact: '',
        email: '',
      });
    },
    onError: (error) => {
      console.error('Error adding dependent:', error);
    },
  });

  // Upload hooks
  const { startUpload, isUploading } = useUploadThing("dependentDocument", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setNewDependent(prev => ({
          ...prev,
          nrcPassportBirthRecordImage: res[0].url
        }));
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
    if (!session) {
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

  // Add this useEffect to update form values when userData changes
  useEffect(() => {
    if (userData) {
      form.reset({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        primaryContact: userData.primaryContact,
        residentialAddress: userData.residentialAddress,
        dob: userData.dob ? new Date(userData.dob) : undefined,
      });
      setAvatar(userData.avatar || '');
      setNrcPassportImage(userData.nrcPassportImage || '');
    }
  }, [userData, form]);

  // Update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      const response = await axios.put('/api/users', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', userEmail] });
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
  if (isLoadingUser || isLoadingTransactions || isLoadingLoans || isLoadingDependents) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (userError) {
    return <div className="flex justify-center items-center h-screen">
      Error: {(userError as Error).message}
    </div>;
  }

  const userInitials = userData?.firstName && userData?.lastName 
    ? `${userData.firstName[0]}${userData.lastName[0]}`
    : 'U';

  return (
    <TabsContent value="profile" className="space-y-6">
      <h1 className='text-dark font-bold mt-10'>User Profile</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions?.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className={transaction.amount > 0 ? "text-green-600" : "text-red-600"}>
                    ${Math.abs(transaction.amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">Profile Information</CardTitle>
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
          <CardContent>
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
                  render={({ field }) => (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          disabled={!isEditing}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Users className="mr-2" />
              Dependents
            </span>
            <Dialog open={isAddingDependent} onOpenChange={setIsAddingDependent}>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon">
                  <PlusCircle className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Dependent</DialogTitle>
                  <DialogDescription>
                    Enter the details of your new dependent here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="personal" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="personal">Personal Info</TabsTrigger>
                    <TabsTrigger value="contact">Contact & ID</TabsTrigger>
                  </TabsList>
                  <TabsContent value="personal">
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="firstName" className="text-right">
                          First Name
                        </Label>
                        <Input
                          id="firstName"
                          value={newDependent.firstName}
                          onChange={(e) => setNewDependent({...newDependent, firstName: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="lastName" className="text-right">
                          Last Name
                        </Label>
                        <Input
                          id="lastName"
                          value={newDependent.lastName}
                          onChange={(e) => setNewDependent({...newDependent, lastName: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="relationship" className="text-right">
                          Relationship
                        </Label>
                        <Select
                          value={newDependent.relationship}
                          onValueChange={(value) => setNewDependent({...newDependent, relationship: value})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Spouse">Spouse</SelectItem>
                            <SelectItem value="Child">Child</SelectItem>
                            <SelectItem value="Parent">Parent</SelectItem>
                            <SelectItem value="Sibling">Sibling</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="gender" className="text-right">
                          Gender
                        </Label>
                        <Select
                          value={newDependent.gender}
                          onValueChange={(value) => setNewDependent({...newDependent, gender: value})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="dob" className="text-right">
                          Date of Birth
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              id="dob"
                              variant={"outline"}
                              className={cn(
                                "col-span-3 justify-start text-left font-normal",
                                !newDependent.dob && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {newDependent.dob ? format(newDependent.dob, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={newDependent.dob || undefined}
                              onSelect={(date) => setNewDependent({...newDependent, dob: date})}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nrcPassportBirthRecordImage" className="text-right">
                          ID Image
                        </Label>
                        <div className="col-span-3">
                          <Input
                            id="nrcPassportBirthRecordImage"
                            type="file"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) handleFileUpload(file)
                            }}
                            disabled={isUploading}
                          />
                          {isUploading && <p>Uploading...</p>}
                          {newDependent.nrcPassportBirthRecordImage && (
                            <p className="mt-2">File uploaded successfully</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="contact">
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nrcPassportBirthRecordNumber" className="text-right">
                          ID Number
                        </Label>
                        <Input
                          id="nrcPassportBirthRecordNumber"
                          value={newDependent.nrcPassportBirthRecordNumber}
                          onChange={(e) => setNewDependent({...newDependent, nrcPassportBirthRecordNumber: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="residentialAddress" className="text-right">
                          Address
                        </Label>
                        <Input
                          id="residentialAddress"
                          value={newDependent.residentialAddress}
                          onChange={(e) => setNewDependent({...newDependent, residentialAddress: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="primaryContact" className="text-right">
                          Contact
                        </Label>
                        <Input
                          id="primaryContact"
                          value={newDependent.primaryContact}
                          onChange={(e) => setNewDependent({...newDependent, primaryContact: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">
                          Email
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={newDependent.email}
                          onChange={(e) => setNewDependent({...newDependent, email: e.target.value})}
                          className="col-span-3"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                <DialogFooter>
                  <Button 
                    type="submit" 
                    onClick={() => {
                      if (newDependent.firstName && newDependent.lastName && newDependent.relationship) {
                        addDependentMutation.mutate(newDependent)
                      }
                    }}
                    disabled={addDependentMutation.isPending || !newDependent.firstName || !newDependent.lastName || !newDependent.relationship}
                  >
                    {addDependentMutation.isPending ? 'Saving...' : 'Save changes'}
                  </Button>
                </DialogFooter>
                {addDependentMutation.isError && (
                  <p className="text-red-500 text-sm mt-2">
                    Error adding dependent: {(addDependentMutation.error as Error).message}
                  </p>
                )}
                {addDependentMutation.isSuccess && (
                  <p className="text-green-500 text-sm mt-2">
                    Dependent added successfully!
                  </p>
                )}
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Relationship</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dependents?.map((dependent) => (
                <TableRow key={dependent.id}>
                  <TableCell>{dependent.firstName} {dependent.lastName}</TableCell>
                  <TableCell>{dependent.relationship}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2" />
            Loan Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan Type</TableHead>
                <TableHead>Amount Requested</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Repayment Progress</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loanApplications?.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>{loan.loan.name}</TableCell>
                  <TableCell>${loan.amountRequested.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={loan.status === "Approved" ? "default" : "secondary"}>
                      {loan.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {loan.status === "Approved" && loan.amountApproved && (
                      <div className="flex items-center space-x-2">
                        <Progress 
                          value={(loan.repaid || 0) / loan.amountApproved * 100} 
                          className="w-[60%]" 
                        />
                        <span className="text-sm text-muted-foreground">
                          {((loan.repaid || 0) / loan.amountApproved * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
          <Button variant="outline">New Loan Application</Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Security Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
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
  );
}

// Move these functions outside the component
const fetchUserData = async (email: string): Promise<User> => {
  if (!email) throw new Error('Email is required');
  console.log('Client: Fetching user data for email:', email);
  
  const response = await axios.get(`/api/users`);
  console.log('Client: User data response:', response.data);
  
  if (!response.data || response.data.error) {
    throw new Error(response.data?.error || 'User not found');
  }

  return response.data;
}

const fetchAccountTransactions = async (email: string): Promise<Transaction[]> => {
  if (!email) throw new Error('Email is required');
  const { data } = await axios.get(`/api/account-transactions`);
  return data.filter((transaction: Transaction) => transaction.user.email === email);
}

const fetchLoanApplications = async (email: string): Promise<LoanApplication[]> => {
  if (!email) throw new Error('Email is required');
  const { data } = await axios.get(`/api/loan-applications`);
  return data.filter((loan: LoanApplication) => loan.user.email === email);
}

const fetchDependents = async (email: string): Promise<Dependent[]> => {
  if (!email) throw new Error('Email is required');
  const { data } = await axios.get(`/api/dependants`);
  return data.filter((dependent: Dependent) => dependent.userId === dependent.userId);
}

export default function Profile() {
  return (
    <QueryClientProvider client={queryClient}>
      <ProfileDashboardContent />
    </QueryClientProvider>
  )
}

