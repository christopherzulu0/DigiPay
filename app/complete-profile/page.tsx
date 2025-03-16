"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { format, set } from "date-fns"
import { CalendarIcon, Loader2, Upload, FileText } from 'lucide-react'
import { useUploadThing } from "@/lib/uploadthing"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"

const formSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  nrcPassportNumber: z.string().min(1, "NRC/Passport number is required"),
  email: z.string().email("Invalid email address"),
  documentType: z.enum(["IMAGE", "PDF"]),
  nrcFrontImage: z.string().optional(),
  nrcBackImage: z.string().optional(),
  nrcPdfDocument: z.string().optional(),
  residentialAddress: z.string().min(1, "Residential address is required"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  dob: z.date({
    required_error: "Date of birth is required",
  }),
  primaryContact: z.string().min(10, "Contact number must be at least 10 digits"),
}).refine((data) => {
  if (data.documentType === "IMAGE") {
    return !!data.nrcFrontImage && !!data.nrcBackImage;
  } else if (data.documentType === "PDF") {
    return !!data.nrcPdfDocument;
  }
  return false;
}, {
  message: "Please upload the required documents",
  path: ["documentType"],
});

export default function CompleteProfile() {
  const router = useRouter()
  const { user } = useUser()
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [uploadingField, setUploadingField] = useState<'front' | 'back' | 'pdf' | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const { startUpload } = useUploadThing("nrcUpload")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      nrcPassportNumber: "",
      documentType: "IMAGE",
      nrcFrontImage: "",
      nrcBackImage: "",
      nrcPdfDocument: "",
      residentialAddress: "",
      gender: "MALE",
      dob: new Date(),
      primaryContact: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setError("");
      setIsSubmitting(true);
      
      console.log("Form values:", values);

      const response = await fetch("/api/users/complete-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          clerkUserId: user?.id,
          dob: values.dob.toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to complete profile");
      }

      // Success! Redirect to home page
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Submission error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'front' | 'back' | 'pdf') => {
    if (!e.target.files?.[0]) return;

    setUploadingField(type);
    setUploadProgress(0);
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 5;
      });
    }, 100);

    try {
      const file = e.target.files[0];
      const uploadedFiles = await startUpload([file]);
      
      if (uploadedFiles && uploadedFiles[0]) {
        setUploadProgress(100);
        switch (type) {
          case 'front':
            form.setValue("nrcFrontImage", uploadedFiles[0].url);
            break;
          case 'back':
            form.setValue("nrcBackImage", uploadedFiles[0].url);
            break;
          case 'pdf':
            form.setValue("nrcPdfDocument", uploadedFiles[0].url);
            break;
        }
      }
    } catch (err) {
      setError("Failed to upload file");
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setUploadingField(null);
        setUploadProgress(0);
      }, 500);
    }
  };

  const years = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i)

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold">Complete Your Profile</CardTitle>
          <CardDescription>Please provide your information to continue</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

<FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="nrcPassportNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NRC/Passport Number</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Format</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select document type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="IMAGE">Image</SelectItem>
                          <SelectItem value="PDF">PDF</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.watch("documentType") === "IMAGE" ? (
                <>
                  <FormField
                    control={form.control}
                    name="nrcFrontImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NRC Front Image</FormLabel>
                        <FormControl>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, 'front')}
                                disabled={uploadingField !== null}
                                className="flex-1"
                              />
                              {uploadingField === 'front' && <Loader2 className="h-4 w-4 animate-spin" />}
                            </div>
                            {uploadingField === 'front' && (
                              <div className="space-y-2">
                                <Progress value={uploadProgress} className="w-full h-2" />
                                <p className="text-sm text-muted-foreground text-center">{uploadProgress}% uploaded</p>
                              </div>
                            )}
                            {field.value && (
                              <div className="relative w-full h-32 rounded-lg overflow-hidden border">
                                <img
                                  src={field.value}
                                  alt="NRC Front"
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormDescription>
                          Upload a clear image of the front of your NRC
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nrcBackImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NRC Back Image</FormLabel>
                        <FormControl>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, 'back')}
                                disabled={uploadingField !== null}
                                className="flex-1"
                              />
                              {uploadingField === 'back' && <Loader2 className="h-4 w-4 animate-spin" />}
                            </div>
                            {uploadingField === 'back' && (
                              <div className="space-y-2">
                                <Progress value={uploadProgress} className="w-full h-2" />
                                <p className="text-sm text-muted-foreground text-center">{uploadProgress}% uploaded</p>
                              </div>
                            )}
                            {field.value && (
                              <div className="relative w-full h-32 rounded-lg overflow-hidden border">
                                <img
                                  src={field.value}
                                  alt="NRC Back"
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormDescription>
                          Upload a clear image of the back of your NRC
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              ) : (
                <FormField
                  control={form.control}
                  name="nrcPdfDocument"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NRC Document (PDF)</FormLabel>
                      <FormControl>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <Input
                              type="file"
                              accept=".pdf"
                              onChange={(e) => handleFileUpload(e, 'pdf')}
                              disabled={uploadingField !== null}
                              className="flex-1"
                            />
                            {uploadingField === 'pdf' && <Loader2 className="h-4 w-4 animate-spin" />}
                          </div>
                          {uploadingField === 'pdf' && (
                            <div className="space-y-2">
                              <Progress value={uploadProgress} className="w-full h-2" />
                              <p className="text-sm text-muted-foreground text-center">{uploadProgress}% uploaded</p>
                            </div>
                          )}
                          {field.value && (
                            <div className="flex items-center gap-2 p-2 border rounded">
                              <FileText className="h-4 w-4" />
                              <a href={field.value} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-500 hover:underline">
                                View uploaded PDF
                              </a>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormDescription>
                        Upload your NRC document in PDF format
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="residentialAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Residential Address</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MALE">Male</SelectItem>
                          <SelectItem value="FEMALE">Female</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => {
                    const currentDate = field.value || new Date();
                    return (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date of birth</FormLabel>
                        <div className="grid gap-2">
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
                        </div>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <FormField
                control={form.control}
                name="primaryContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Contact</FormLabel>
                    <FormControl>
                      <Input {...field} type="tel" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full"
                disabled={uploadingField !== null || isSubmitting}
                onClick={() => {
                  const isValid = form.trigger();
                  console.log("Form state:", form.formState);
                  console.log("Form values:", form.getValues());
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : uploadingField !== null ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Complete Profile'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

