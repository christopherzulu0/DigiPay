"use client"

import React from "react"

import { useState, useEffect } from "react"
import { useUser } from "@clerk/nextjs"
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { format, addMonths } from "date-fns"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarIcon, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { allocateContribution } from "../utils/contributionAllocation"
import ContributionSummary from "../components/ContributionSummary"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"
import Image from "next/image"

interface Contribution {
  id: number
  amount: number
  contributionDate: string
  paymentMethod: string
  status: string
  notes?: string
  approvedAt?: string
  accountTransaction: {
    referenceNumber: string
  }
  approvedBy?: {
    firstName: string
    lastName: string
  }
  goalId?: number
  allocations: {
    id: number
    month: string
    amount: number
  }[]
  remainingAmount?: number
  category?: string
}

interface ContributionFormData {
  amount: string
  paymentMethod: string
  category: string
  goalId?: number
  status?: string
  referenceNumber?: string
}

interface MobileMoneyPaymentData {
  phoneNumber: string
  amount: string
  referenceNumber: string
}

interface ContributionGoal {
  id: number
  targetAmount: number
  startDate: string
  endDate: string
  category: string
  description?: string
  progress: number
  remainingAmount: number
}

const PAYMENT_METHODS = [
  {
    value: "Airtel ZM",
    label: "Airtel Money",
    icon: "https://s3-ap-southeast-1.amazonaws.com/bsy/iportal/images/airtel-logo-white-text-vertical.jpg",
    color: "bg-red-50 dark:bg-red-900/20",
    description: "Pay with Airtel Money",
  },
  {
    value: "MTN ZM",
    label: "MTN Mobile Money",
    icon: "https://upload.wikimedia.org/wikipedia/commons/9/93/New-mtn-logo.jpg",
    color: "bg-yellow-50 dark:bg-yellow-900/20",
    description: "Pay with MTN Mobile Money",
  },
  {
    value: "Zamtel ZM",
    label: "Zamtel Kwacha",
    icon: "https://pbs.twimg.com/media/GKAFMslXIAAU6TO.png",
    color: "bg-green-50 dark:bg-green-900/20",
    description: "Pay with Zamtel Kwacha",
  },
]

const CONTRIBUTION_CATEGORIES = [
  { value: "monthlyDues", label: "Monthly Dues" },
  { value: "specialProject", label: "Special Project" },
  { value: "emergencyFund", label: "Emergency Fund" },
]

function PaymentMethodOption({ method }: { method: (typeof PAYMENT_METHODS)[0] }) {
  return (
    <div
      className={cn(
        "flex items-center space-x-3 rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors duration-200",
        method.color,
      )}
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 relative rounded-full overflow-hidden border-2 border-primary">
        <Image src={method.icon || "/placeholder.svg"} alt={method.label} fill className="object-cover" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{method.label}</p>
        <p className="text-xs text-muted-foreground">{method.description}</p>
      </div>
    </div>
  )
}

function Contributed() {
  const [formData, setFormData] = useState<ContributionFormData>({
    amount: "",
    paymentMethod: "",
    category: "monthlyDues",
    goalId: undefined,
  })
  const [reminderEnabled, setReminderEnabled] = useState(false)
  const { toast } = useToast()
  const { user } = useUser()
  const queryClient = useQueryClient()
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false)
  const [goalFormData, setGoalFormData] = useState({
    targetAmount: "",
    endDate: new Date(addMonths(new Date(), 12)),
    category: "",
    description: "",
  })
  const [monthlyContribution, setMonthlyContribution] = useState(0)
  const [lastPaidMonth, setLastPaidMonth] = useState<Date | null>(null)
  const [isMobileMoneyDialogOpen, setIsMobileMoneyDialogOpen] = useState(false)
  const [mobileMoneyData, setMobileMoneyData] = useState<MobileMoneyPaymentData>({
    phoneNumber: "",
    amount: "",
    referenceNumber: "",
  })
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null)
  const [statusCheckInterval, setStatusCheckInterval] = useState<NodeJS.Timeout | null>(null)

  // Fetch contributions
  const {
    data: contributions,
    isLoading: isLoadingContributions,
    error: contributionsError,
  } = useQuery<Contribution[]>({
    queryKey: ["contributions"],
    queryFn: async () => {
      const response = await axios.get("/api/payments/member-contribution")
      console.log("Raw contributions data:", response.data)
      return response.data
    },
    enabled: !!user?.id,
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
    onError: (error: any) => {
      console.error("Error fetching contributions:", error)
      toast({
        title: "Error",
        description: "Failed to fetch contributions. Please try again.",
        variant: "destructive",
        duration: 5000,
      })
    },
    select: (data) =>
      data.map((contribution) => ({
        ...contribution,
        allocations:
          contribution.allocations?.map((a) => ({
            id: a.id,
            month: format(new Date(a.month), "MMM yyyy"),
            amount: a.amount,
          })) || [],
        totalAllocated: contribution.allocations?.reduce((sum, a) => sum + a.amount, 0) || 0,
      })),
  })

  // Fetch contribution goals with progress
  const { data: goals, isLoading: isLoadingGoals } = useQuery<ContributionGoal[]>({
    queryKey: ["contributionGoals"],
    queryFn: async () => {
      const response = await axios.get("/api/contribution-goals")
      console.log("Raw goals data:", response.data)
      return response.data
    },
    enabled: !!user?.id,
  })

  // Add a new query to fetch monthly contribution info
  const { data: memberContributionInfo } = useQuery({
    queryKey: ["memberContributionInfo"],
    queryFn: async () => {
      const response = await axios.get("/api/member-contribution-info")
      return response.data
    },
    enabled: !!user?.id,
    onSuccess: (data) => {
      setMonthlyContribution(data.monthlyContribution)
      setLastPaidMonth(new Date(data.lastPaidMonth))
    },
  })

  // Submit contribution mutation
  const submitContribution = useMutation({
    mutationFn: async (data: ContributionFormData) => {
      const response = await axios.post("/api/payments/member-contribution", data)
      return response.data
    },
    onMutate: () => {
      toast({
        title: "Processing",
        description: "Submitting your contribution...",
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributions"] })
      toast({
        title: "Success!",
        description: "Your contribution has been submitted successfully.",
        variant: "default",
        className: "bg-green-500 text-white",
        duration: 5000,
      })
      setFormData({
        amount: "",
        paymentMethod: "",
        category: "monthlyDues",
        goalId: undefined,
      })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to submit contribution. Please try again.",
        variant: "destructive",
        duration: 5000,
      })
    },
  })

  // Create contribution goal mutation
  const createGoal = useMutation({
    mutationFn: async (data: typeof goalFormData) => {
      const response = await axios.post("/api/contribution-goals", data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributionGoals"] })
      toast({
        title: "Success!",
        description: "Contribution goal has been created successfully.",
        variant: "default",
        className: "bg-green-500 text-white",
        duration: 5000,
      })
      setIsGoalDialogOpen(false)
      setGoalFormData({
        targetAmount: "",
        endDate: new Date(addMonths(new Date(), 12)),
        category: "",
        description: "",
      })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to create goal. Please try again.",
        variant: "destructive",
        duration: 5000,
      })
    },
  })

  // Update the handleContributionApproval mutation
  const handleContributionApproval = useMutation({
    mutationFn: async (contributionId: number) => {
      try {
        // Get the monthly contribution requirement
        const settingsResponse = await axios.get("/api/admin/monthly-contribution")
        const monthlyRequirement = Number.parseFloat(settingsResponse.data.value)
        console.log("Monthly requirement:", monthlyRequirement)

        // Get the contribution details from the existing contributions data
        const contribution = contributions?.find(c => c.id === contributionId)
        if (!contribution) {
          throw new Error("Contribution not found")
        }
        console.log("Contribution to allocate:", contribution)

        // Get member's last paid month
        const memberInfoResponse = await axios.get("/api/member-contribution-info")
        const lastPaidMonth = new Date(memberInfoResponse.data.lastPaidMonth)
        console.log("Last paid month:", lastPaidMonth)

        // Calculate allocation if contribution amount is greater than monthly requirement
        const { allocation, remainingAmount } = allocateContribution(
          contribution.amount,
          monthlyRequirement,
          lastPaidMonth,
        )
        console.log("Allocation result:", { allocation, remainingAmount })

        // Update the contribution with allocation
        return axios.put(`/api/payments/member-contribution`, {
          id: contributionId,
          status: "Approved",
          allocation,
          remainingAmount,
        })
      } catch (error) {
        console.error("Error in contribution approval:", error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contributions"] })
      toast({
        title: "Success",
        description: "Contribution approved and allocated successfully",
        variant: "default",
        className: "bg-green-500 text-white",
      })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to approve contribution",
        variant: "destructive",
      })
    },
  })

  // Add this function to handle mobile money payment
  const handleMobileMoneyPayment = async (amount: number) => {
    try {
      setIsProcessingPayment(true);
      setPaymentStatus("PENDING");

      // Validate phone number format first
      const phoneRegex = /^0[7-9][0-9]{8}$/;
      if (!phoneRegex.test(mobileMoneyData.phoneNumber)) {
        throw new Error('Please enter a valid Zambian phone number (e.g., 0977123456)');
      }

      // First create a pending contribution
      const contributionResponse = await submitContribution.mutateAsync({
        amount: amount.toString(),
        paymentMethod: formData.paymentMethod,
        category: formData.category || 'General',
        status: 'PENDING'
      });

      console.log('Contribution response:', contributionResponse);

      if (!contributionResponse || !contributionResponse.id) {
        throw new Error('Failed to create contribution: Invalid response from server');
      }

      // Get the contribution ID and reference number from the response
      const contributionId = contributionResponse.id;
      const referenceNumber = contributionResponse.accountTransaction[0]?.referenceNumber;
     
      console.log("reference number:", referenceNumber)
      if (!referenceNumber) {
        console.error('Contribution response:', contributionResponse);
        throw new Error('Failed to get reference number from contribution. Please try again.');
      }

      // Update mobileMoneyData with the reference number
      setMobileMoneyData(prev => ({
        ...prev,
        referenceNumber
      }));

      console.log('Initiating mobile money payment with:', {
        phoneNumber: mobileMoneyData.phoneNumber,
        amount: amount.toString(),
        contributionId: contributionId.toString(),
        referenceNumber
      });

      // Initiate mobile money payment
      const response = await axios.post('/api/mobile-money', {
        phoneNumber: mobileMoneyData.phoneNumber,
        amount: amount.toString(),
        contributionId: contributionId.toString(),
        referenceNumber
      });

      if (!response.data.success) {
        throw new Error(response.data.error || 'Failed to initiate mobile money payment');
      }

      toast({
        title: "Payment Initiated",
        description: "Please check your phone for the payment prompt.",
      });

      // Start checking payment status
      const interval = setInterval(async () => {
        try {
          const statusResponse = await axios.get(`/api/mobile-money/status/${response.data.transactionId}`);
          console.log('Payment status check:', statusResponse.data);
          
          if (statusResponse.data.status === 'SUCCESS') {
            clearInterval(interval);
            setPaymentStatus('SUCCESS');
            
            // Update the contribution status to Approved
            await submitContribution.mutateAsync({
              amount: amount.toString(),
              paymentMethod: formData.paymentMethod,
              category: formData.category || 'General',
              status: 'Approved'
            });

            setIsMobileMoneyDialogOpen(false);
            setMobileMoneyData({
              phoneNumber: '',
              amount: '',
              referenceNumber: ''
            });

            toast({
              title: "Payment Successful",
              description: "Your contribution has been recorded.",
              variant: "default",
              className: "bg-green-500 text-white",
            });
          } else if (statusResponse.data.status === 'FAILED') {
            clearInterval(interval);
            setPaymentStatus('FAILED');
            
            // Update the contribution status
            await submitContribution.mutateAsync({
              amount: amount.toString(),
              paymentMethod: formData.paymentMethod,
              category: formData.category || 'General',
              status: 'FAILED'
            });

            toast({
              title: "Payment Failed",
              description: "Please try again or contact support.",
              variant: "destructive",
            });
          }
        } catch (error) {
          console.error('Error checking payment status:', error);
          clearInterval(interval);
          setPaymentStatus('FAILED');
          
          // Update the contribution status
          await submitContribution.mutateAsync({
            amount: amount.toString(),
            paymentMethod: formData.paymentMethod,
            category: formData.category || 'General',
            status: 'FAILED'
          });

          toast({
            title: "Error",
            description: "Failed to check payment status. Please contact support.",
            variant: "destructive",
          });
        }
      }, 5000); // Check every 5 seconds

      // Clean up interval after 5 minutes
      setTimeout(() => {
        clearInterval(interval);
        if (paymentStatus === 'PENDING') {
          setPaymentStatus('FAILED');
          toast({
            title: "Timeout",
            description: "Payment verification timed out. Please contact support.",
            variant: "destructive",
          });
        }
      }, 300000); // 5 minutes
    } catch (error: any) {
      console.error('Mobile money payment error:', error);
      setPaymentStatus('FAILED');
      toast({
        title: "Error",
        description: error?.response?.data?.error || error?.message || "Failed to process payment",
        variant: "destructive",
      });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (statusCheckInterval) {
        clearInterval(statusCheckInterval)
      }
    }
  }, [statusCheckInterval])

  const handleInputChange = (field: keyof ContributionFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isProcessingPayment) {
      return // Prevent submitting while a payment is being processed
    }

    if (!formData.amount || !formData.paymentMethod || !formData.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
        duration: 3000,
      })
      return
    }

    const amount = Number.parseFloat(formData.amount)
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
        duration: 3000,
      })
      return
    }

    // Check if payment method is mobile money
    if (PAYMENT_METHODS.some((method) => method.value === formData.paymentMethod)) {
      setMobileMoneyData((prev) => ({
        ...prev,
        amount: formData.amount,
      }))
      setIsMobileMoneyDialogOpen(true)
      return
    }

    // Only proceed with direct submission for non-mobile money payments
    try {
      // Generate a reference number for direct payments
      const referenceNumber = `CONT${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`

      await submitContribution.mutateAsync({
        amount: amount.toString(),
        paymentMethod: formData.paymentMethod,
        category: formData.category || "General",
        referenceNumber: referenceNumber,
      })

      // Reset form after successful submission
      setFormData({
        amount: "",
        paymentMethod: "",
        category: "monthlyDues",
        goalId: undefined,
      })

      toast({
        title: "Success",
        description: "Contribution submitted successfully",
        variant: "default",
        className: "bg-green-500 text-white",
      })
    } catch (error) {
      console.error("Error submitting contribution:", error)
    }
  }

  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!goalFormData.targetAmount || !goalFormData.category) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
        duration: 3000,
      })
      return
    }

    const amount = Number.parseFloat(goalFormData.targetAmount)
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
        duration: 3000,
      })
      return
    }

    try {
      await createGoal.mutateAsync(goalFormData)
    } catch (error) {
      // Error is handled by the mutation's onError callback
    }
  }

  const totalContributions =
    contributions?.reduce((sum, contribution) => {
      const isApproved = contribution.status === "Approved"
      return isApproved ? sum + (contribution.amount || 0) : sum
    }, 0) ?? 0

  // Calculate goal progress
  const goalsWithProgress =
    goals?.map((goal) => {
      const goalContributions = contributions?.filter((c) => c.goalId === goal.id && c.status === "Approved") || []

      const progress = goalContributions.reduce((sum, c) => sum + (c.amount || 0), 0)
      const remainingAmount = Math.max(0, goal.targetAmount - progress)
      const progressPercentage = (progress / (goal.targetAmount || 1)) * 100

      return {
        ...goal,
        progress,
        remainingAmount,
        progressPercentage,
      }
    }) || []

  // Group contributions by month for analytics
  const monthlyContributions =
    contributions?.reduce((acc: { [key: string]: number }, contribution) => {
      if (contribution.status === "Approved") {
        const month = format(new Date(contribution.contributionDate), "MMM")
        acc[month] = (acc[month] || 0) + (contribution.amount || 0)
      }
      return acc
    }, {}) || {}

  // Group contributions by category for analytics
  const categoryContributions =
    contributions?.reduce((acc: { [key: string]: number }, contribution) => {
      if (contribution.status === "Approved") {
        // Use notes as category, with fallback to "General"
        const category = contribution.category || "General"
        acc[category] = (acc[category] || 0) + (contribution.amount || 0)
      }
      return acc
    }, {}) || {}

  if (isLoadingContributions) {
    return <SkeletonLoader />
  }

  if (contributionsError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Failed to load contributions. Please try again later.</AlertDescription>
        </Alert>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["contributions"] })} variant="outline">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen ">
      {/*<Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />*/}
      <main className="flex-1 overflow-auto dark:bg-gray-900 ">
        <div className="container mx-auto px-2 sm:px-6 lg:px-8 py-2 sm:py-8 max-w-6xl">
          <ContributionSummary />
          <div className="space-y-4 sm:space-y-8 mt-4 sm:mt-7">
            <Card>
              <CardHeader>
                <CardTitle>Make a Contribution</CardTitle>
                <CardDescription>Submit a new contribution to your account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount</Label>
                      <Input
                        id="amount"
                        placeholder="Enter amount"
                        type="number"
                        value={formData.amount}
                        onChange={(e) => handleInputChange("amount", e.target.value)}
                        required
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethod">Payment Method</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {PAYMENT_METHODS.map((method) => (
                          <div
                            key={method.value}
                            className={cn(
                              "relative rounded-lg border-2 transition-all duration-200",
                              formData.paymentMethod === method.value
                                ? "border-primary ring-2 ring-primary ring-opacity-50"
                                : "border-transparent hover:border-primary/50",
                            )}
                          >
                            <input
                              type="radio"
                              id={`payment-${method.value}`}
                              name="paymentMethod"
                              value={method.value}
                              checked={formData.paymentMethod === method.value}
                              onChange={() => handleInputChange("paymentMethod", method.value)}
                              className="sr-only"
                            />
                            <label htmlFor={`payment-${method.value}`} className="cursor-pointer">
                              <PaymentMethodOption method={method} />
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Contribution Category</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTRIBUTION_CATEGORIES.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {goals && goals.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="goal">Apply to Goal (Optional)</Label>
                      <Select
                        value={formData.goalId?.toString() || "none"}
                        onValueChange={(value) => handleInputChange("goalId", value === "none" ? "" : value)}
                      >
                        <SelectTrigger id="goal">
                          <SelectValue placeholder="Select a goal to contribute towards" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No specific goal</SelectItem>
                          {goals.map((goal) => {
                            const progress =
                              contributions?.reduce(
                                (sum, contribution) =>
                                  contribution.status === "Approved" && contribution.goalId === goal.id
                                    ? sum + contribution.amount
                                    : sum,
                                0,
                              ) || 0
                            const remaining = Math.max(0, goal.targetAmount - progress)
                            return (
                              <SelectItem key={goal.id} value={goal.id.toString()}>
                                {goal.category} (ZMW {remaining.toFixed(2)} remaining)
                              </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <Button
                    type="submit"
                    disabled={submitContribution.isPending || isProcessingPayment}
                    className="w-full"
                  >
                    {submitContribution.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Contribution"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contribution Analytics</CardTitle>
                <CardDescription>Visualize your contribution patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="monthly">
                  <TabsList>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    <TabsTrigger value="category">By Category</TabsTrigger>
                  </TabsList>
                  <TabsContent value="monthly">
                    <div className="h-[200px] flex items-end justify-between space-x-1 sm:space-x-2">
                      {Object.entries(monthlyContributions).map(([month, amount]) => {
                        const maxAmount = Math.max(...Object.values(monthlyContributions))
                        const height = (amount / maxAmount) * 100
                        return (
                          <div key={month} className="flex flex-col items-center flex-1 min-w-[20px]">
                            <div className="w-full bg-primary rounded-t" style={{ height: `${height}%` }} />
                            <div className="mt-2 text-[10px] sm:text-xs">{month}</div>
                            <div className="text-[10px] sm:text-xs font-medium truncate w-full text-center">
                              {amount.toFixed(0)}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </TabsContent>
                  <TabsContent value="category">
                    <div className="space-y-4">
                      {Object.entries(categoryContributions).map(([category, amount]) => {
                        const totalAmount = totalContributions || 0
                        const percentage = totalAmount > 0 ? ((amount || 0) / totalAmount) * 100 : 0
                        return (
                          <div key={category} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">{category}</span>
                              <span>ZMW {(amount || 0).toFixed(2)}</span>
                            </div>
                            <Progress value={percentage || 0} className="h-2" />
                            <div className="text-xs text-muted-foreground text-right">
                              {(percentage || 0).toFixed(1)}%
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Contribution History</CardTitle>
                <CardDescription>View your past contributions and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  {/* Desktop view - only show on medium screens and up */}
                  <div className="hidden md:block relative overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Reference</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Allocated Months</TableHead>
                          <TableHead>Allocated Amounts</TableHead>
                          <TableHead>Remaining</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contributions?.map((contribution) => (
                          <TableRow key={contribution.id}>
                            <TableCell className="whitespace-nowrap">
                              {format(new Date(contribution.contributionDate), "MMM dd, yyyy")}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              {contribution.accountTransaction.referenceNumber}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              ZMW {(contribution.amount || 0).toFixed(2)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">{contribution.paymentMethod}</TableCell>
                            <TableCell className="whitespace-nowrap">{contribution.category || "General"}</TableCell>
                            <TableCell>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  contribution.status === "Approved"
                                    ? "bg-green-100 text-green-800"
                                    : contribution.status === "PENDING"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {contribution.status}
                              </span>
                            </TableCell>
                            <TableCell>
                              {contribution.status === "Approved" && contribution.allocations?.length > 0 ? (
                                <div className="space-y-1">
                                  {contribution.allocations.map((allocation, index) => (
                                    <div key={index} className="text-sm">
                                      {allocation.month}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">Not allocated</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {contribution.status === "Approved" && contribution.allocations?.length > 0 ? (
                                <div className="space-y-1">
                                  {contribution.allocations.map((allocation, index) => (
                                    <div key={index} className="text-sm">
                                      ZMW {allocation.amount.toFixed(2)}
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">N/A</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {contribution.status === "Approved" ? (
                                <div className="text-sm">
                                  {contribution.remainingAmount > 0 ? (
                                    <span>ZMW {contribution.remainingAmount.toFixed(2)}</span>
                                  ) : (
                                    <span className="text-green-600">Fully Allocated</span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">N/A</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile view - only show on small screens */}
                  <div className="md:hidden space-y-4">
                    {contributions?.map((contribution) => (
                      <Card key={contribution.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="font-medium">
                                {format(new Date(contribution.contributionDate), "MMM dd, yyyy")}
                              </div>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  contribution.status === "Approved"
                                    ? "bg-green-100 text-green-800"
                                    : contribution.status === "PENDING"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-red-100 text-red-800"
                                }`}
                              >
                                {contribution.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="text-muted-foreground">Amount:</div>
                              <div className="font-medium">ZMW {(contribution.amount || 0).toFixed(2)}</div>

                              <div className="text-muted-foreground">Method:</div>
                              <div>{contribution.paymentMethod}</div>

                              <div className="text-muted-foreground">Category:</div>
                              <div>{contribution.category || "General"}</div>

                              <div className="text-muted-foreground">Reference:</div>
                              <div className="truncate">{contribution.accountTransaction.referenceNumber}</div>
                            </div>

                            {contribution.status === "Approved" && contribution.allocations?.length > 0 && (
                              <div className="mt-2 pt-2 border-t">
                                <div className="text-sm font-medium mb-1">Allocations:</div>
                                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                                  {contribution.allocations.map((allocation, index) => (
                                    <React.Fragment key={index}>
                                      <div className="text-muted-foreground">{allocation.month}:</div>
                                      <div>ZMW {allocation.amount.toFixed(2)}</div>
                                    </React.Fragment>
                                  ))}

                                  <div className="text-muted-foreground col-span-2 mt-1 pt-1 border-t">
                                    Remaining:
                                    {contribution.remainingAmount > 0 ? (
                                      <span className="ml-1 font-medium">
                                        ZMW {contribution.remainingAmount.toFixed(2)}
                                      </span>
                                    ) : (
                                      <span className="ml-1 text-green-600 font-medium">Fully Allocated</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="justify-between">
                <div className="text-sm text-muted-foreground">
                  Total Approved: <span className="font-medium">ZMW {(totalContributions || 0).toFixed(2)}</span>
                </div>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contribution Reminders</CardTitle>
                <CardDescription>Set up automated reminders for your contributions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch id="reminder-mode" checked={reminderEnabled} onCheckedChange={setReminderEnabled} />
                  <Label htmlFor="reminder-mode">Enable monthly contribution reminders</Label>
                </div>
                {reminderEnabled && (
                  <Alert className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Reminders Enabled</AlertTitle>
                    <AlertDescription>You will receive monthly reminders to make your contributions.</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card className="mb-20">
              <CardHeader>
                <CardTitle>Contribution Goals</CardTitle>
                <CardDescription>Track your progress towards your contribution goals</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingGoals ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : goals && goals.length > 0 ? (
                  <div className="space-y-4">
                    {goalsWithProgress.map((goal) => (
                      <div key={goal.id} className="space-y-2">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                          <div>
                            <h4 className="font-medium">{goal.category}</h4>
                            <p className="text-sm text-muted-foreground">{goal.description}</p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="font-medium">
                              ZMW {(goal.progress || 0).toFixed(2)} / ZMW {(goal.targetAmount || 0).toFixed(2)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Due by {format(new Date(goal.endDate), "MMM dd, yyyy")}
                            </p>
                          </div>
                        </div>
                        <Progress value={goal.progressPercentage} className="h-2" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{(goal.progressPercentage || 0).toFixed(1)}% Complete</span>
                          <span>ZMW {(goal.remainingAmount || 0).toFixed(2)} Remaining</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground">No contribution goals set</p>
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => setIsGoalDialogOpen(true)}>
                      Set your first goal
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
              <DialogContent className="sm:max-w-[425px] w-[95vw] max-w-full sm:w-full">
                <DialogHeader>
                  <DialogTitle>Set Contribution Goal</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleGoalSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="targetAmount">Target Amount</Label>
                    <Input
                      id="targetAmount"
                      placeholder="Enter target amount"
                      type="number"
                      value={goalFormData.targetAmount}
                      onChange={(e) => setGoalFormData((prev) => ({ ...prev, targetAmount: e.target.value }))}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={goalFormData.category}
                      onValueChange={(value) => setGoalFormData((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CONTRIBUTION_CATEGORIES.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Target Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !goalFormData.endDate && "text-muted-foreground",
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {goalFormData.endDate ? format(goalFormData.endDate, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={goalFormData.endDate}
                          onSelect={(date) => setGoalFormData((prev) => ({ ...prev, endDate: date || prev.endDate }))}
                          disabled={(date) => date < new Date() || date > addMonths(new Date(), 24)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Input
                      id="description"
                      placeholder="Enter goal description"
                      value={goalFormData.description}
                      onChange={(e) => setGoalFormData((prev) => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createGoal.isPending}>
                      {createGoal.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Setting Goal...
                        </>
                      ) : (
                        "Set Goal"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog
              open={isMobileMoneyDialogOpen}
              onOpenChange={(open) => {
                // Only allow closing if not processing payment or if payment is failed
                if (!open && isProcessingPayment && paymentStatus !== "FAILED") {
                  return // Prevent dialog from closing
                }

                if (!open && statusCheckInterval) {
                  clearInterval(statusCheckInterval)
                }
                setIsMobileMoneyDialogOpen(open)
              }}
            >
              <DialogContent className="sm:max-w-[425px] w-[95vw] max-w-full sm:w-full">
                <DialogHeader>
                  <DialogTitle>Mobile Money Payment</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input
                      type="tel"
                      placeholder="Enter phone number (e.g., 0977123456)"
                      value={mobileMoneyData.phoneNumber}
                      onChange={(e) =>
                        setMobileMoneyData((prev) => ({
                          ...prev,
                          phoneNumber: e.target.value,
                        }))
                      }
                      disabled={isProcessingPayment}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Amount</Label>
                    <Input type="text" value={mobileMoneyData.amount || formData.amount} disabled={true} />
                  </div>
                  {isProcessingPayment && (
                    <Alert>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <AlertTitle>Processing Payment</AlertTitle>
                      <AlertDescription>
                        {paymentStatus === "SUCCESS"
                          ? "Payment successful! Recording your contribution..."
                          : "Please check your phone for the payment prompt and confirm the transaction."}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
                <DialogFooter>
                  {paymentStatus === "FAILED" ? (
                    <Button onClick={() => setIsMobileMoneyDialogOpen(false)} variant="outline">
                      Close
                    </Button>
                  ) : null}

                  <Button
                    onClick={() => handleMobileMoneyPayment(Number.parseFloat(formData.amount))}
                    disabled={isProcessingPayment || !mobileMoneyData.phoneNumber}
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing Payment...
                      </>
                    ) : (
                      "Pay Now"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function Contributions() {
  const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <Contributed />
    </QueryClientProvider>
  )
}

