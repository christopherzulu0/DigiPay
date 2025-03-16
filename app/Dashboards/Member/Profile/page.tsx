"use client"

import { useState, useEffect } from "react"
import { useUser } from "@clerk/nextjs"
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { format, set } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  CalendarIcon,
  CreditCardIcon,
  EyeIcon,
  FileTextIcon,
  LockIcon,
  PencilIcon,
  ShieldCheckIcon,
  UserIcon,
  XIcon,
} from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { useUploadThing } from "@/lib/uploadthing"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"
import BottomNavigation from "../components/BottomNavigation"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"
import RoleProtection from "@/app/components/RoleProtection"

// Create a client
const queryClient = new QueryClient()

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  primaryContact: string
  residentialAddress: string
  nrcPassportImage?: string
  avatar?: string
  dob: string | Date
  gender: string
  nrcPassportNumber: string
}

interface TransactionType {
  id: number
  name: string
}

interface Transaction {
  id: number
  transactionDate: string
  description: string
  amount: number
  referenceNumber: string
  transactionType: TransactionType
  user: {
    email: string
  }
}

interface Loan {
  id: number
  name: string
}

interface LoanApplication {
  id: number
  amount: number
  status: string
  amountApproved?: number
  repaid?: number
  loan: {
    id: number
    name: string
  }
  user: {
    email: string
    firstName: string
    lastName: string
  }
  creditRating?: {
    ratingLevel: string
  }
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
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

function ProfileDashboardContent() {
  const [isEditing, setIsEditing] = useState(false)
  const [date, setDate] = useState<Date | null>(null)
  const [avatar, setAvatar] = useState<string>("")
  const [nrcPassportImage, setNrcPassportImage] = useState<string>("")
  const [activeTab, setActiveTab] = useState("profile")

  const { user } = useUser()
  const { toast } = useToast()

  const queryClient = useQueryClient()

  // Query to get the database user
  const { data: dbUser, isLoading: isLoadingDbUser } = useQuery({
    queryKey: ["dbUser", user?.id],
    queryFn: async () => {
      if (!user?.id) throw new Error("Not authenticated")
      const { data } = await axios.get("/api/user/db-profile")
      return data
    },
    enabled: !!user?.id,
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to load user profile",
        variant: "destructive",
      })
    },
  })

  const { data: transactions, isLoading: isLoadingTransactions } = useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: () => fetchAccountTransactions(user?.id!),
    enabled: !!user?.id,
  })

  const { data: loanApplications, isLoading: isLoadingLoans } = useQuery({
    queryKey: ["loans", user?.id],
    queryFn: () => fetchLoanApplications(user?.id!),
    enabled: !!user?.id,
  })

  // Upload hooks
  const { startUpload, isUploading } = useUploadThing("dependentDocument", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setNrcPassportImage(res[0].url)
        toast({
          title: "Success",
          description: "File uploaded successfully",
        })
      }
    },
    onUploadError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload file",
        variant: "destructive",
      })
    },
  })

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to upload files",
        variant: "destructive",
      })
      return
    }

    try {
      await startUpload([file])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      })
    }
  }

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
  })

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
      })
      setAvatar(dbUser.avatar || "")
      setNrcPassportImage(dbUser.nrcPassportImage || "")
    }
  }, [dbUser, form])

  // Update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      const response = await axios.put("/api/user/db-profile", data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dbUser", user?.id] })
      setIsEditing(false)
      toast({
        title: "Success",
        description: "Profile updated successfully",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      })
    },
  })

  const onSubmit = async (data: ProfileFormValues) => {
    await updateProfileMutation.mutateAsync(data)
  }

  // Loading and error states
  if (isLoadingDbUser || isLoadingTransactions || isLoadingLoans) {
    return <SkeletonLoader />
  }

  const userInitials = dbUser?.firstName && dbUser?.lastName ? `${dbUser.firstName[0]}${dbUser.lastName[0]}` : "U"

  const getTransactionStatusColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case "deposit":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "withdrawal":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "transfer":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "payment":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          {/* Sidebar - visible on large screens */}
          <div className="hidden lg:block">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 space-y-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="h-24 w-24 border-4 border-primary/10">
                  <AvatarImage src={avatar} alt="Profile picture" />
                  <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-bold">
                    {dbUser?.firstName} {dbUser?.lastName}
                  </h2>
                  <p className="text-sm text-muted-foreground">{dbUser?.email}</p>
                </div>
              </div>

              <Separator />

              <nav className="space-y-2">
                <Button
                  variant={activeTab === "profile" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("profile")}
                >
                  <UserIcon className="mr-2 h-4 w-4" />
                  Profile
                </Button>
                <Button
                  variant={activeTab === "transactions" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("transactions")}
                >
                  <CreditCardIcon className="mr-2 h-4 w-4" />
                  Transactions
                </Button>
                {/* <Button
                  variant={activeTab === "security" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setActiveTab("security")}
                >
                  <ShieldCheckIcon className="mr-2 h-4 w-4" />
                  Security
                </Button> */}
              </nav>

              <Separator />

              <div className="rounded-lg bg-primary/10 p-4">
                <h3 className="font-medium mb-2">Account Status</h3>
                <div className="flex items-center">
                  <Badge
                    variant="outline"
                    className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                  >
                    Active
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="flex flex-col space-y-6 mb-10">
            {/* Mobile tabs - visible on small screens */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="lg:hidden">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                {/* <TabsTrigger value="security">Security</TabsTrigger> */}
              </TabsList>
            </Tabs>

            {/* Profile Tab */}
            {activeTab === "profile" && (
              <Card className="shadow-sm ">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <div>
                    <CardTitle className="text-2xl font-bold">Profile Information</CardTitle>
                    <CardDescription>Manage your personal information</CardDescription>
                  </div>
                  <Button
                    variant={isEditing ? "destructive" : "outline"}
                    size="sm"
                    onClick={() => {
                      if (isEditing) {
                        form.reset()
                      }
                      setIsEditing(!isEditing)
                    }}
                    className="flex items-center gap-1"
                  >
                    {isEditing ? (
                      <>
                        <XIcon className="h-4 w-4" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <PencilIcon className="h-4 w-4" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                </CardHeader>
                <Separator />
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <CardContent className="pt-6">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="flex flex-col items-center space-y-2 sm:col-span-2">
                        <Avatar className="h-24 w-24 border-4 border-primary/10">
                          <AvatarImage src={avatar} alt="Profile picture" />
                          <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                            {userInitials}
                          </AvatarFallback>
                        </Avatar>
                        {isEditing && (
                          <Button variant="outline" size="sm" className="mt-2">
                            Change Photo
                          </Button>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="font-medium">
                          First Name
                        </Label>
                        <Input
                          {...form.register("firstName")}
                          readOnly={!isEditing}
                          className={cn(
                            "transition-all",
                            !isEditing && "bg-muted",
                            form.formState.errors.firstName && "border-red-500",
                          )}
                        />
                        {form.formState.errors.firstName && (
                          <p className="text-sm text-red-500">{form.formState.errors.firstName.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="font-medium">
                          Last Name
                        </Label>
                        <Input
                          {...form.register("lastName")}
                          readOnly={!isEditing}
                          className={cn(
                            "transition-all",
                            !isEditing && "bg-muted",
                            form.formState.errors.lastName && "border-red-500",
                          )}
                        />
                        {form.formState.errors.lastName && (
                          <p className="text-sm text-red-500">{form.formState.errors.lastName.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="font-medium">
                          Email
                        </Label>
                        <Input
                          {...form.register("email")}
                          type="email"
                          readOnly={!isEditing}
                          className={cn(
                            "transition-all",
                            !isEditing && "bg-muted",
                            form.formState.errors.email && "border-red-500",
                          )}
                        />
                        {form.formState.errors.email && (
                          <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="primaryContact" className="font-medium">
                          Phone
                        </Label>
                        <Input
                          {...form.register("primaryContact")}
                          readOnly={!isEditing}
                          className={cn(
                            "transition-all",
                            !isEditing && "bg-muted",
                            form.formState.errors.primaryContact && "border-red-500",
                          )}
                        />
                        {form.formState.errors.primaryContact && (
                          <p className="text-sm text-red-500">{form.formState.errors.primaryContact.message}</p>
                        )}
                      </div>

                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="residentialAddress" className="font-medium">
                          Address
                        </Label>
                        <Textarea
                          {...form.register("residentialAddress")}
                          readOnly={!isEditing}
                          className={cn(
                            "transition-all",
                            !isEditing && "bg-muted",
                            form.formState.errors.residentialAddress && "border-red-500",
                          )}
                        />
                        {form.formState.errors.residentialAddress && (
                          <p className="text-sm text-red-500">{form.formState.errors.residentialAddress.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="dob" className="font-medium">
                          Date of Birth
                        </Label>
                        <Controller
                          control={form.control}
                          name="dob"
                          render={({ field }) => {
                            const currentDate = field.value || new Date()
                            return (
                              <div className="grid gap-2">
                                {isEditing ? (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-2">
                                      <Select
                                        value={currentDate.getMonth().toString()}
                                        onValueChange={(month) => {
                                          const newDate = set(currentDate, { month: Number.parseInt(month) })
                                          field.onChange(newDate)
                                        }}
                                      >
                                        <SelectTrigger className="w-full">
                                          <SelectValue>{format(currentDate, "MMMM")}</SelectValue>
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
                                          const newDate = set(currentDate, { year: Number.parseInt(year) })
                                          field.onChange(newDate)
                                        }}
                                      >
                                        <SelectTrigger className="w-full">
                                          <SelectValue>{currentDate.getFullYear()}</SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                          {Array.from(
                                            { length: new Date().getFullYear() - 1900 + 1 },
                                            (_, i) => new Date().getFullYear() - i,
                                          ).map((year) => (
                                            <SelectItem key={year} value={year.toString()}>
                                              {year}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <Button
                                          variant="outline"
                                          className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !field.value && "text-muted-foreground",
                                          )}
                                        >
                                          <CalendarIcon className="mr-2 h-4 w-4" />
                                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                          mode="single"
                                          selected={field.value}
                                          onSelect={field.onChange}
                                          month={currentDate}
                                          disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                          initialFocus
                                          showOutsideDays={false}
                                        />
                                      </PopoverContent>
                                    </Popover>
                                  </div>
                                ) : (
                                  <div className="p-3 bg-muted rounded-md flex items-center">
                                    <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                                    {format(currentDate, "MMMM d, yyyy")}
                                  </div>
                                )}
                              </div>
                            )
                          }}
                        />
                        {form.formState.errors.dob && (
                          <p className="text-sm text-red-500">{form.formState.errors.dob.message}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end pt-2">
                    {isEditing && (
                      <Button type="submit" disabled={updateProfileMutation.isPending} className="w-full sm:w-auto">
                        {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    )}
                  </CardFooter>
                </form>
              </Card>
            )}

            {/* Transactions Tab */}
            {activeTab === "transactions" && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl font-bold">Recent Transactions</CardTitle>
                  <CardDescription>View your recent account activity</CardDescription>
                </CardHeader>
                <Separator />
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center space-x-2">
                        <Input placeholder="Search transactions..." className="max-w-xs" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Select defaultValue="all">
                          <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Transactions</SelectItem>
                            <SelectItem value="deposit">Deposits</SelectItem>
                            <SelectItem value="withdrawal">Withdrawals</SelectItem>
                            <SelectItem value="transfer">Transfers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="rounded-lg border overflow-hidden">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/50">
                              <TableHead className="font-medium">Date</TableHead>
                              <TableHead className="font-medium">Type</TableHead>
                              <TableHead className="font-medium">Reference</TableHead>
                              <TableHead className="font-medium text-right">Amount</TableHead>
                              <TableHead className="font-medium w-[50px]"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {transactions && transactions.length > 0 ? (
                              transactions.map((transaction) => (
                                <TableRow key={transaction.id} className="hover:bg-muted/50">
                                  <TableCell className="font-medium">
                                    {transaction.transactionDate
                                      ? format(new Date(transaction.transactionDate), "MMM dd, yyyy")
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      className={cn(
                                        "font-normal",
                                        getTransactionStatusColor(transaction.transactionType?.name),
                                      )}
                                    >
                                      {transaction.transactionType?.name || "N/A"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="font-mono text-sm">
                                    {transaction.referenceNumber || "N/A"}
                                  </TableCell>
                                  <TableCell
                                    className={cn(
                                      "text-right font-medium",
                                      transaction.amount > 0 ? "text-green-600" : "text-red-600",
                                    )}
                                  >
                                    {transaction.amount > 0 ? "+" : ""}
                                    ZMW {transaction.amount ? Math.abs(transaction.amount).toFixed(2) : "0.00"}
                                  </TableCell>
                                  <TableCell>
                                    <Button variant="ghost" size="icon">
                                      <EyeIcon className="h-4 w-4" />
                                      <span className="sr-only">View details</span>
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                                  No transactions found
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">Showing {transactions?.length || 0} transactions</p>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" disabled={!transactions?.length}>
                          Previous
                        </Button>
                        <Button variant="outline" size="sm" disabled={!transactions?.length}>
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Security Tab */}
            {/* {activeTab === "security" && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-2xl font-bold">Security Settings</CardTitle>
                  <CardDescription>Manage your account security preferences</CardDescription>
                </CardHeader>
                <Separator />
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div className="bg-muted/50 rounded-lg p-4 border">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <LockIcon className="h-4 w-4 mr-2 text-primary" />
                            <h3 className="font-medium">Two-Factor Authentication</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Add an extra layer of security to your account by requiring a verification code
                          </p>
                        </div>
                        <Switch id="two-factor" />
                      </div>
                    </div>

                    <div className="bg-muted/50 rounded-lg p-4 border">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <FileTextIcon className="h-4 w-4 mr-2 text-primary" />
                            <h3 className="font-medium">Login History</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            View a log of devices that have logged into your account
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          View History
                        </Button>
                      </div>
                    </div>

                    <div className="bg-muted/50 rounded-lg p-4 border">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center">
                            <ShieldCheckIcon className="h-4 w-4 mr-2 text-primary" />
                            <h3 className="font-medium">Password</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Change your password to keep your account secure
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Change Password
                        </Button>
                      </div>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4 border border-amber-200 dark:border-amber-800">
                      <div className="flex items-start gap-4">
                        <div className="bg-amber-100 dark:bg-amber-900 p-2 rounded-full">
                          <ShieldCheckIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-medium">Security Recommendations</h3>
                          <p className="text-sm text-muted-foreground">
                            We recommend updating your password regularly and enabling two-factor authentication for
                            maximum security.
                          </p>
                          <Button variant="outline" size="sm" className="mt-2">
                            Review Security
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )} */}
          </div>
        </div>
      </div>

      {/* Bottom Navigation for Mobile */}
      {/* <div className="lg:hidden">
        <BottomNavigation />
      </div> */}
    </div>
  )
}

// Move these functions outside the component
const fetchAccountTransactions = async (userId: string): Promise<Transaction[]> => {
  if (!userId) throw new Error("User ID is required")
  const { data } = await axios.get(`/api/account-transactions`)
  return data
}

const fetchLoanApplications = async (userId: string): Promise<LoanApplication[]> => {
  if (!userId) throw new Error("User ID is required")
  const { data } = await axios.get(`/api/loan-applications`)
  return data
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

