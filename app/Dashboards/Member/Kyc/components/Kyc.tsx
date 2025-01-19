"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { CalendarIcon, CameraIcon, ArrowLeftIcon, ArrowRightIcon, CheckCircle2, FileText } from 'lucide-react'
import { Mail, Hash, Phone, MapPin, CreditCard, User, Briefcase, DollarSign } from 'lucide-react'
import { useUser } from "@clerk/nextjs"
import { useQuery, useMutation, useQueryClient, QueryClientProvider, QueryClient } from "@tanstack/react-query"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from 'lucide-react'
import { useUploadThing } from "@/lib/uploadthing"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { queryClient } from "@/lib/react-query"
import { Progress } from "@/components/ui/progress"

const formSchema = z.object({
  idType: z.enum(["passport", "driverLicense", "nationalId"], {
    required_error: "Please select an ID type.",
  }),
  employmentStatus: z.enum(["employed", "selfEmployed", "unemployed", "student"], {
    required_error: "Please select an employment status.",
  }),
  employerName: z.string().min(2, {
    message: "Employer name must be at least 2 characters.",
  }),
  employmentDuration: z.string().min(1, {
    message: "Please enter your employment duration.",
  }),
  annualIncome: z.string().refine((val) => !isNaN(Number(val)), {
    message: "Annual income must be a valid number.",
  }),
  payslips: z.array(z.string()).min(1, {
    message: "Please upload at least one payslip.",
  }),
  bankStatements: z.array(z.string()).min(1, {
    message: "Please upload at least one bank statement.",
  }),
})

const steps = [
  { title: "Personal Information", fields: ["idType"] },
  { title: "Employment Details", fields: ["employmentStatus", "employerName", "employmentDuration", "annualIncome"] },
  { title: "Financial Documents", fields: ["payslips", "bankStatements"] },
]

interface KycData {
  id: number
  status: string
  idType: string
  idNumber: string
  idImage: string
  employmentStatus: string
  employerName: string | null
  employmentDuration: string | null
  annualIncome: number
  payslips: string[]
  bankStatements: string[]
  additionalIncomeSources: any | null
  verifiedDate: string | null
  rejectedDate: string | null
  user: {
    firstName: string
    lastName: string
    email: string
    memberId: string
    nrcPassportNumber: string
    residentialAddress: string
    primaryContact: string
  }
}

function renderInfoItem(icon: React.ReactNode, label: string, value: string | null | undefined) {
  return (
      <div className="flex items-center space-x-3">
        {icon}
        <div className="flex flex-col space-y-1">
          <Label className="text-sm text-muted-foreground">{label}</Label>
          <div className="text-sm font-medium">{value || 'Not provided'}</div>
        </div>
      </div>
  )
}

function renderDocumentLink(url: string, label: string) {
  return (
      <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 p-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
      >
        <FileText className="h-4 w-4 text-blue-500" />
        <span className="text-sm text-blue-600 hover:underline">{label}</span>
      </a>
  )
}

function Data() {
  const { user } = useUser()
  const [currentStep, setCurrentStep] = useState(0)
  const [uploadingId, setUploadingId] = useState(false)
  const [uploadingDocs, setUploadingDocs] = useState(false)
  const [idUploadProgress, setIdUploadProgress] = useState(0)
  const [fileUploads, setFileUploads] = useState<{ [key: string]: number }>({})

  const queryClient = useQueryClient()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      idType: undefined,
      employmentStatus: undefined,
      employerName: "",
      employmentDuration: "",
      annualIncome: "",
      payslips: [],
      bankStatements: [],
    },
  })

  const { startUpload: uploadId } = useUploadThing("kycIdImage")
  const { startUpload: uploadDocs } = useUploadThing("kycDocuments")

  const { data: existingKyc, isLoading } = useQuery<KycData | null>({
    queryKey: ['kyc'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/kyc/user')
        if (!response.ok) {
          throw new Error('Failed to fetch KYC information')
        }
        return response.json()
      } catch (error) {
        console.error('Error fetching KYC:', error)
        toast({
          title: "Error",
          description: "Failed to fetch KYC information",
          variant: "destructive",
        })
        return null
      }
    },
  })

  const submitKycMutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const response = await fetch('/api/kyc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          annualIncome: parseFloat(values.annualIncome),
        }),
      })
      if (!response.ok) {
        throw new Error('Failed to submit KYC')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['kyc'])
      toast({
        title: "Success",
        description: "Your KYC information has been submitted successfully.",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to submit KYC',
        variant: "destructive",
      })
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to submit KYC",
        variant: "destructive",
      })
      return
    }

    submitKycMutation.mutate(values)
  }

  const handleIdImageUpload = async (file: File) => {
    setUploadingId(true)
    setIdUploadProgress(0)
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setIdUploadProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval)
          return prev
        }
        return prev + 5
      })
    }, 100)

    try {
      const [res] = await uploadId([file])
      if (res) {
        setIdUploadProgress(100)
        form.setValue('idImage', res.url)
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to upload ID image",
        variant: "destructive",
      })
    } finally {
      clearInterval(progressInterval)
      setTimeout(() => {
        setUploadingId(false)
        setIdUploadProgress(0)
      }, 500)
    }
  }

  const handleDocumentUpload = async (files: File[], fieldName: "payslips" | "bankStatements") => {
    setUploadingDocs(true)
    
    // Initialize progress for each file
    const newUploads = files.reduce((acc, file, index) => {
      acc[`${fieldName}-${index}`] = 0
      return acc
    }, {} as { [key: string]: number })
    
    setFileUploads(prev => ({ ...prev, ...newUploads }))

    try {
      // Upload each file individually to show separate progress
      const uploadPromises = files.map(async (file, index) => {
        const progressKey = `${fieldName}-${index}`
        
        // Simulate progress for individual file
        const progressInterval = setInterval(() => {
          setFileUploads(prev => ({
            ...prev,
            [progressKey]: prev[progressKey] >= 95 ? prev[progressKey] : prev[progressKey] + 5
          }))
        }, 100)

        try {
          const [res] = await uploadDocs([file])
          if (res) {
            setFileUploads(prev => ({ ...prev, [progressKey]: 100 }))
            return res.url
          }
        } finally {
          clearInterval(progressInterval)
        }
      })

      const urls = (await Promise.all(uploadPromises)).filter(Boolean) as string[]
      if (urls.length) {
        form.setValue(fieldName, [...form.getValues(fieldName), ...urls])
      }
    } catch (err) {
      toast({
        title: "Error",
        description: `Failed to upload ${fieldName}`,
        variant: "destructive",
      })
    } finally {
      setTimeout(() => {
        setUploadingDocs(false)
        setFileUploads({})
      }, 500)
    }
  }

  const currentFields = steps[currentStep].fields

  const nextStep = () => {
    const fieldsToValidate = steps[currentStep].fields as Array<keyof z.infer<typeof formSchema>>
    form.trigger(fieldsToValidate).then((isValid) => {
      if (isValid) {
        setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
      }
    })
  }

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  return (
      <>
        <div className="w-full px-4 mt-5 sm:px-6 lg:px-8">
          <Tabs defaultValue="existing" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="existing">Existing KYC</TabsTrigger>
              <TabsTrigger value="new">New Application</TabsTrigger>
            </TabsList>

            <TabsContent value="existing" className="space-y-4">
              {isLoading ? (
                  <div className="flex items-center justify-center min-h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
              ) : existingKyc && existingKyc.status !== 'REJECTED' ? (
                  <Card>
                    <CardHeader className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <CardTitle className="text-xl sm:text-2xl">Your KYC Information</CardTitle>
                        <Badge variant={
                          existingKyc.status === 'APPROVED' ? 'success' :
                              existingKyc.status === 'REJECTED' ? 'destructive' :
                                  'default'
                        }>
                          {existingKyc.status}
                        </Badge>
                      </div>
                      {existingKyc.status === 'REJECTED' && (
                          <Alert variant="destructive" className="mt-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>KYC Rejected</AlertTitle>
                            <AlertDescription>
                              Your KYC was rejected. Please submit a new application with correct information.
                            </AlertDescription>
                          </Alert>
                      )}
                      {existingKyc.status === 'PENDING' && (
                          <Alert className="mt-4">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Under Review</AlertTitle>
                            <AlertDescription>
                              Your KYC is currently under review. We'll notify you once it's processed.
                            </AlertDescription>
                          </Alert>
                      )}
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 space-y-8">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <Avatar className="w-16 h-16">
                            <AvatarImage src={`https://api.dicebear.com/6.x/initials/svg?seed=${existingKyc.user.firstName} ${existingKyc.user.lastName}`} />
                            <AvatarFallback>{existingKyc.user.firstName[0]}{existingKyc.user.lastName[0]}</AvatarFallback>
                          </Avatar>
                          <div className="text-center sm:text-left">
                            <h2 className="text-2xl font-bold">{existingKyc.user.firstName} {existingKyc.user.lastName}</h2>
                            <p className="text-sm text-gray-500">Member ID: {existingKyc.user.memberId}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {renderInfoItem(<Mail className="w-5 h-5 text-blue-500" />, "Email", existingKyc.user.email)}
                          {renderInfoItem(<Hash className="w-5 h-5 text-green-500" />, "NRC/Passport", existingKyc.user.nrcPassportNumber)}
                          {renderInfoItem(<Phone className="w-5 h-5 text-indigo-500" />, "Contact", existingKyc.user.primaryContact)}
                          {renderInfoItem(<MapPin className="w-5 h-5 text-red-500" />, "Address", existingKyc.user.residentialAddress)}
                          {renderInfoItem(<CreditCard className="w-5 h-5 text-purple-500" />, "ID Type", existingKyc.idType)}
                          {renderInfoItem(<Hash className="w-5 h-5 text-orange-500" />, "ID Number", existingKyc.idNumber)}
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h3 className="text-lg font-semibold mb-4">Employment Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {renderInfoItem(<Briefcase className="w-5 h-5 text-gray-500" />, "Employment Status", existingKyc.employmentStatus)}
                          {renderInfoItem(<DollarSign className="w-5 h-5 text-emerald-500" />, "Annual Income", `ZMK ${existingKyc.annualIncome.toLocaleString()}`)}
                          {existingKyc.employerName && renderInfoItem(<User className="w-5 h-5 text-cyan-500" />, "Employer Name", existingKyc.employerName)}
                          {renderInfoItem(
                            <Briefcase className="w-5 h-5 text-gray-500" />,
                            "Employment Duration",
                            existingKyc.employmentDuration ? `${existingKyc.employmentDuration} years` : 'Not provided'
                          )}
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h3 className="text-lg font-semibold mb-4">Documents</h3>
                        <div className="space-y-6">
                          <div>
                            <p className="text-sm font-medium text-gray-500 mb-2">ID Document</p>
                            <div className="relative w-full max-w-md mx-auto aspect-video rounded-lg overflow-hidden">
                              <img
                                  src={existingKyc.idImage}
                                  alt="ID Document"
                                  className="absolute inset-0 w-full h-full object-contain bg-gray-100"
                              />
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <p className="text-sm font-medium text-gray-500 mb-2">Payslips</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {existingKyc.payslips.map((url, index) => (
                                    renderDocumentLink(url, `Payslip ${index + 1}`)
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-500 mb-2">Bank Statements</p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {existingKyc.bankStatements.map((url, index) => (
                                    renderDocumentLink(url, `Bank Statement ${index + 1}`)
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
              ) : (
                  <Card>
                    <CardContent className="p-4 sm:p-6">
                      <div className="text-center">
                        <h3 className="text-lg font-semibold mb-2">No KYC Application Found</h3>
                        <p className="text-gray-500 mb-4">Please submit a new KYC application to proceed.</p>
                      </div>
                    </CardContent>
                  </Card>
              )}
            </TabsContent>

            <TabsContent value="new">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  {existingKyc && existingKyc.status !== 'REJECTED' ? (
                      <div className="text-center p-4 sm:p-6">
                        <h3 className="text-lg font-semibold mb-2">KYC Already Submitted</h3>
                        <p className="text-gray-500">You already have an active KYC application.</p>
                      </div>
                  ) : (
                      <>
                        <h2 className="text-xl sm:text-2xl font-bold mb-6">New KYC Application</h2>
                        <div className="mb-8">
                          <div className="flex justify-between">
                            {steps.map((step, index) => (
                                <div key={step.title} className="flex flex-col items-center">
                                  <div className={cn(
                                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                                      index <= currentStep ? "bg-primary text-primary-foreground" : "bg-gray-200 text-gray-400"
                                  )}>
                                    {index + 1}
                                  </div>
                                  <span className="text-xs mt-1 text-center">{step.title}</span>
                                </div>
                            ))}
                          </div>
                          <div className="mt-2 h-2 bg-gray-200 rounded-full">
                            <div
                                className="h-full bg-primary rounded-full transition-all duration-300 ease-in-out"
                                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                        <Form {...form}>
                          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {currentFields.includes("idType") && (
                                <FormField
                                    control={form.control}
                                    name="idType"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>ID Type</FormLabel>
                                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select ID type" />
                                              </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                              <SelectItem value="passport">Passport</SelectItem>
                                              <SelectItem value="driverLicense">Driver's License</SelectItem>
                                              <SelectItem value="nationalId">National ID</SelectItem>
                                            </SelectContent>
                                          </Select>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("employmentStatus") && (
                                <FormField
                                    control={form.control}
                                    name="employmentStatus"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Employment Status</FormLabel>
                                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select employment status" />
                                              </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                              <SelectItem value="employed">Employed</SelectItem>
                                              <SelectItem value="selfEmployed">Self-Employed</SelectItem>
                                              <SelectItem value="unemployed">Unemployed</SelectItem>
                                              <SelectItem value="student">Student</SelectItem>
                                            </SelectContent>
                                          </Select>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("employerName") && (
                                <FormField
                                    control={form.control}
                                    name="employerName"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Employer Name</FormLabel>
                                          <FormControl>
                                            <Input placeholder="Company Name" {...field} />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("employmentDuration") && (
                                <FormField
                                    control={form.control}
                                    name="employmentDuration"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Employment Duration</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                    <SelectTrigger>
                                                            <SelectValue placeholder="Select duration" />
                                                        </SelectTrigger>
                                                </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="0-1">Less than 1 year</SelectItem>
                                                            <SelectItem value="1-2">1-2 years</SelectItem>
                                                            <SelectItem value="2-5">2-5 years</SelectItem>
                                                            <SelectItem value="5-10">5-10 years</SelectItem>
                                                            <SelectItem value="10+">More than 10 years</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                            <FormDescription>
                                                How long have you been with your current employer?
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("annualIncome") && (
                                <FormField
                                    control={form.control}
                                    name="annualIncome"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Annual Income</FormLabel>
                                          <FormControl>
                                            <Input type="number" placeholder="50000" {...field} />
                                          </FormControl>
                                          <FormDescription>Please enter your annual income in ZMW.</FormDescription>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("payslips") && (
                                <FormField
                                    control={form.control}
                                    name="payslips"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Payslips</FormLabel>
                                          <FormControl>
                                            <div className="space-y-4">
                                              <div className="flex items-center space-x-4">
                                                <Input
                                                    type="file"
                                                    accept=".pdf,.jpg,.png"
                                                    onChange={(e) => {
                                                      const files = Array.from(e.target.files || []);
                                                      handleDocumentUpload(files, "payslips");
                                                    }}
                                                    multiple
                                                    disabled={uploadingDocs}
                                                />
                                                {/* {uploadingDocs && <Loader2 className="h-4 w-4 animate-spin" />} */}
                                              </div>
                                              {/* Show individual progress bars for payslips */}
                                              {Object.entries(fileUploads)
                                                .filter(([key]) => key.startsWith('payslips-'))
                                                .map(([key, progress]) => (
                                                  <div key={key} className="space-y-2">
                                                    <Progress value={progress} className="w-full h-2" />
                                                    <p className="text-sm text-muted-foreground text-center">
                                                      File {parseInt(key.split('-')[1]) + 1}: {progress}% uploaded
                                                    </p>
                                                  </div>
                                                ))
                                              }
                                              {field.value.length > 0 && (
                                                  <div className="space-y-2">
                                                    {field.value.map((url, index) => (
                                                        <div key={index} className="flex items-center justify-between">
                                                          <a
                                                              href={url}
                                                              target="_blank"
                                                              rel="noopener noreferrer"
                                                              className="text-sm text-blue-600 hover:underline"
                                                          >
                                                            Payslip {index + 1}
                                                          </a>
                                                        </div>
                                                    ))}
                                                  </div>
                                              )}
                                            </div>
                                          </FormControl>
                                          <FormDescription>Please upload your last 3 months of payslips.</FormDescription>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("bankStatements") && (
                                <FormField
                                    control={form.control}
                                    name="bankStatements"
                                    render={({ field }) => (
                                        <FormItem>
                                          <FormLabel>Bank Statements</FormLabel>
                                          <FormControl>
                                            <div className="space-y-4">
                                              <div className="flex items-center space-x-4">
                                                <Input
                                                    type="file"
                                                    accept=".pdf,.jpg,.png"
                                                    onChange={(e) => {
                                                      const files = Array.from(e.target.files || []);
                                                      handleDocumentUpload(files, "bankStatements");
                                                    }}
                                                    multiple
                                                    disabled={uploadingDocs}
                                                />
                                                {/* {uploadingDocs && <Loader2 className="h-4 w-4 animate-spin" />} */}
                                              </div>
                                              {/* Show individual progress bars for bank statements */}
                                              {Object.entries(fileUploads)
                                                .filter(([key]) => key.startsWith('bankStatements-'))
                                                .map(([key, progress]) => (
                                                  <div key={key} className="space-y-2">
                                                    <Progress value={progress} className="w-full h-2" />
                                                    <p className="text-sm text-muted-foreground text-center">
                                                      File {parseInt(key.split('-')[1]) + 1}: {progress}% uploaded
                                                    </p>
                                                  </div>
                                                ))
                                              }
                                              {field.value.length > 0 && (
                                                  <div className="space-y-2">
                                                    {field.value.map((url, index) => (
                                                        <div key={index} className="flex items-center justify-between">
                                                          <a
                                                              href={url}
                                                              target="_blank"
                                                              rel="noopener noreferrer"
                                                              className="text-sm text-blue-600 hover:underline"
                                                          >
                                                            Bank Statement {index + 1}
                                                          </a>
                                                        </div>
                                                    ))}
                                                  </div>
                                              )}
                                            </div>
                                          </FormControl>
                                          <FormDescription>Please upload your last 3 months of bank statements.</FormDescription>
                                          <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            {currentFields.includes("startDate") && (
                                <FormField
                                    control={form.control}
                                    name="startDate"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Start Date</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value ? new Date(field.value) : undefined}
                                                        onSelect={field.onChange}
                                                        disabled={(date) =>
                                                            date > new Date() || date < new Date("1900-01-01")
                                                        }
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormDescription>
                                                When did you start your current employment?
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            <div className="flex flex-col sm:flex-row justify-between gap-4 mt-8">
                              <Button
                                  type="button"
                                  onClick={prevStep}
                                  disabled={currentStep === 0}
                                  variant="outline"
                                  className="w-full sm:w-auto"
                              >
                                <ArrowLeftIcon className="mr-2 h-4 w-4" /> Previous
                              </Button>
                              {currentStep === steps.length - 1 ? (
                                  <Button
                                      type="submit"
                                      className="w-full sm:w-auto"
                                      disabled={submitKycMutation.isPending}
                                  >
                                    {submitKycMutation.isPending ? (
                                        <>
                                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                          Submitting...
                                        </>
                                    ) : (
                                        'Submit KYC Information'
                                    )}
                                  </Button>
                              ) : (
                                  <Button type="button" onClick={nextStep} className="w-full sm:w-auto">
                                    Next <ArrowRightIcon className="ml-2 h-4 w-4" />
                                  </Button>
                              )}
                            </div>
                            {submitKycMutation.isError && (
                                <Alert variant="destructive" className="mt-4">
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertTitle>Error</AlertTitle>
                                  <AlertDescription>
                                    {submitKycMutation.error instanceof Error ? submitKycMutation.error.message : 'An error occurred'}
                                  </AlertDescription>
                                </Alert>
                            )}

                            {submitKycMutation.isSuccess && (
                                <Alert className="mt-4">
                                  <CheckCircle2 className="h-4 w-4" />
                                  <AlertTitle>Success</AlertTitle>
                                  <AlertDescription>
                                    Your KYC information has been submitted successfully.
                                  </AlertDescription>
                                </Alert>
                            )}
                          </form>
                        </Form>
                      </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </>
  )
}

export default function Kyc() {
  return (
    <QueryClientProvider client={queryClient}>
      <Data />
    </QueryClientProvider>
  )
}