"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { AdminForm } from "@/app/components/organization/admin-form"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUploader } from "@/app/components/organization/file-uploader"
import { ArrowLeft, Save, Trash } from "lucide-react"
import Link from "next/link"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "@clerk/nextjs"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

interface GroupFormData {
  name: string
  description: string
  maxMembers: number
  minContribution: number
  loanInterestRate: number
  groupRules: string
  allowNewMembers: boolean
  requireKYC: boolean
  image?: string
  adminEmail: string
  adminRole: string
}

interface FileUploaderProps {
  accept: string
  maxSize: number
  onUpload: (url: string) => void
}

interface AdminFormProps {
  onAdminChange: (email: string, role: string) => void
}

export default function CreateGroupPage() {
  const router = useRouter()
  const { userId, isLoaded, isSignedIn } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [formProgress, setFormProgress] = useState(25)
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [formData, setFormData] = useState<GroupFormData>({
    name: "",
    description: "",
    maxMembers: 100,
    minContribution: 0,
    loanInterestRate: 0,
    groupRules: "",
    allowNewMembers: true,
    requireKYC: false,
    adminEmail: "",
    adminRole: "GROUP_ADMIN"
  })
  const [hasPermission, setHasPermission] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [shouldRedirect, setShouldRedirect] = useState(false)

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      toast.error("You must be signed in to create a group")
      setShouldRedirect(true)
      return
    }

    const checkPermission = async () => {
      try {
        const response = await fetch("/api/auth/check-permission", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permission: "cooperatives.create"
          })
        })

        if (!response.ok) {
          throw new Error("Failed to check permission")
        }

        const data = await response.json()
        console.log("Permission check response:", data)
        setHasPermission(data.hasPermission)
      } catch (error) {
        console.error("Error checking permission:", error)
        setHasPermission(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkPermission()
  }, [isLoaded, isSignedIn])

  useEffect(() => {
    if (shouldRedirect) {
      router.push("/sign-in")
    }
  }, [shouldRedirect, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({
      ...prev,
      [id]: value
    }))
  }

  const handleSwitchChange = (id: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [id]: checked
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
    setIsSubmitting(true)

      // Validate required fields
      if (!formData.name || !formData.description || !formData.groupRules) {
        toast.error("Please fill in all required fields")
        return
      }

      const response = await fetch("/api/cooperative/super-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "CREATE_COOPERATIVE",
          cooperativeId: null, // This will be created
          name: formData.name,
          description: formData.description,
          groupRules: formData.groupRules,
          monthlyContribution: formData.minContribution,
          image: formData.image,
          maxMembers: formData.maxMembers,
          minContribution: formData.minContribution,
          loanInterestRate: formData.loanInterestRate,
          allowNewMembers: formData.allowNewMembers,
          requireKYC: formData.requireKYC,
          adminEmail: formData.adminEmail,
          adminRole: formData.adminRole
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create cooperative")
      }

      const cooperative = await response.json()
      toast.success("Cooperative created successfully")
      router.push(`/super-user/organization/${cooperative.id}`)
    } catch (error) {
      console.error("Error creating cooperative:", error)
      toast.error(error instanceof Error ? error.message : "Failed to create cooperative")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNextStep = () => {
    const nextStep = currentStep + 1
    setCurrentStep(nextStep)
    setFormProgress(nextStep * 25)
  }

  const handlePreviousStep = () => {
    const prevStep = currentStep - 1
    setCurrentStep(prevStep)
    setFormProgress(prevStep * 25)
  }

  if (isLoading) {
    return (
      <SkeletonLoader/>
    )
  }

  if (!hasPermission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            You don't have permission to create a cooperative. Please contact your administrator.
          </p>
          <Button onClick={() => router.push("/super-user/organization")}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Suspense>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/super-user/organization">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create New Group</h1>
            <p className="text-muted-foreground">Set up a new DigiPay group or cooperative</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" className="hidden sm:flex">
            <Trash className="mr-2 h-4 w-4" />
            Discard
          </Button>
          <Button type="submit" form="create-group-form" disabled={isSubmitting}>
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "Creating..." : "Create Group"}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <p className="text-sm">Step {currentStep} of 4</p>
          <p className="text-sm">{formProgress}% Complete</p>
        </div>
        <Progress value={formProgress} className="h-2" />
      </div>

      <form id="create-group-form" onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Group Template</CardTitle>
                <CardDescription>Start with a template or create a group from scratch</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template">Select a template (optional)</Label>
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger id="template">
                      <SelectValue placeholder="Choose a template or start from scratch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scratch">Start from scratch</SelectItem>
                      <SelectItem value="savings">Savings Group</SelectItem>
                      <SelectItem value="investment">Investment Club</SelectItem>
                      <SelectItem value="community">Community Cooperative</SelectItem>
                      <SelectItem value="business">Business Funding Circle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  <Card
                    className={`cursor-pointer border-2 ${selectedTemplate === "" ? "border-primary" : "border-border"}`}
                    onClick={() => setSelectedTemplate("")}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-base">Start from scratch</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">Create a custom group with your own settings</p>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer border-2 ${selectedTemplate === "savings" ? "border-primary" : "border-border"}`}
                    onClick={() => setSelectedTemplate("savings")}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-base">Savings Group</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">For regular savings and small loans</p>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer border-2 ${selectedTemplate === "investment" ? "border-primary" : "border-border"}`}
                    onClick={() => setSelectedTemplate("investment")}
                  >
                    <CardHeader className="p-4">
                      <CardTitle className="text-base">Investment Club</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">For pooled investments and returns</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button type="button" onClick={handleNextStep}>
                  Continue
                </Button>
              </CardFooter>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Group Information</CardTitle>
                <CardDescription>Enter the details for the new group</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Group Name</Label>
                    <Input 
                      id="name" 
                      placeholder="Enter group name" 
                      value={formData.name}
                      onChange={handleInputChange}
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxMembers">Maximum Members</Label>
                    <Input 
                      id="maxMembers" 
                      type="number" 
                      placeholder="100" 
                      value={formData.maxMembers}
                      onChange={handleInputChange}
                      required 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="minContribution">Minimum Contribution (USD)</Label>
                    <Input 
                      id="minContribution" 
                      type="number" 
                      placeholder="0" 
                      value={formData.minContribution}
                      onChange={handleInputChange}
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="loanInterestRate">Loan Interest Rate (%)</Label>
                    <Input
                      id="loanInterestRate"
                      type="number"
                      step="0.01"
                      placeholder="5.00"
                      value={formData.loanInterestRate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Enter group description" 
                    rows={3} 
                    value={formData.description}
                    onChange={handleInputChange}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="groupRules">Group Rules</Label>
                  <Textarea 
                    id="groupRules" 
                    placeholder="Enter group rules" 
                    rows={5} 
                    value={formData.groupRules}
                    onChange={handleInputChange}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label>Group Logo</Label>
                  <FileUploader 
                    accept="image/*" 
                    maxSize={4}
                    onUpload={(url) => {
                      setFormData(prev => ({ ...prev, image: url }))
                    }}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Back
                </Button>
                <Button type="button" onClick={handleNextStep}>
                  Continue
                </Button>
              </CardFooter>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Group Admin</CardTitle>
                <CardDescription>Add an administrator for this group</CardDescription>
              </CardHeader>
              <CardContent>
                <AdminForm 
                  onAdminChange={(email, role) => {
                    setFormData(prev => ({
                      ...prev,
                      adminEmail: email,
                      adminRole: role
                    }))
                  }}
                />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Back
                </Button>
                <Button type="button" onClick={handleNextStep}>
                  Continue
                </Button>
              </CardFooter>
            </Card>
          )}

          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Group Settings</CardTitle>
                <CardDescription>Configure additional settings for the group</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Membership Settings</h3>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="allowNewMembers">Allow New Members</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow new members to join the group
                      </p>
                    </div>
                    <Switch
                      id="allowNewMembers"
                      checked={formData.allowNewMembers}
                      onCheckedChange={(checked) => handleSwitchChange("allowNewMembers", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="requireKYC">Require KYC Verification</Label>
                      <p className="text-sm text-muted-foreground">
                        Require members to complete KYC verification
                      </p>
                    </div>
                    <Switch
                      id="requireKYC"
                      checked={formData.requireKYC}
                      onCheckedChange={(checked) => handleSwitchChange("requireKYC", checked)}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={handlePreviousStep}>
                  Back
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Group"}
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </form>
    </div>
    </Suspense>
  )
}

