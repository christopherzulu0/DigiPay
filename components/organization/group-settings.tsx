"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { useAuth } from "@clerk/nextjs"
import { Loader2 } from "lucide-react"

interface Cooperative {
  id: number
  name: string
  description: string
  groupRules: string
  monthlyContribution: number
  image: string | null
  createdAt: string
  maxMembers: number
  minContribution: number
  loanInterestRate: number
  allowNewMembers: boolean
  requireKYC: boolean
}

interface GroupSettingsProps {
  id: string
}

export function GroupSettings({ id }: GroupSettingsProps) {
  const { getToken } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cooperative, setCooperative] = useState<Cooperative | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    maxMembers: 0,
    minContribution: 0,
    monthlyContribution: 0,
    loanInterestRate: 0,
    description: "",
    groupRules: "",
    allowNewMembers: false,
    requireKYC: false,
  })

  useEffect(() => {
    const fetchCooperative = async () => {
      try {
        const token = await getToken()
        const response = await fetch(`/api/cooperatives/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || "Failed to fetch cooperative")
        }

        const data = await response.json()
        
        // Validate the data matches the expected cooperative
        if (data.id !== parseInt(id)) {
          throw new Error("Received data for wrong cooperative")
        }

        setCooperative(data)
        setFormData({
          name: data.name,
          maxMembers: data.maxMembers,
          minContribution: data.minContribution,
          monthlyContribution: data.monthlyContribution,
          loanInterestRate: data.loanInterestRate,
          description: data.description,
          groupRules: data.groupRules,
          allowNewMembers: data.allowNewMembers,
          requireKYC: data.requireKYC,
        })
      } catch (err) {
        console.error("Error fetching cooperative:", err)
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchCooperative()
    }
  }, [id, getToken])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    
    // Handle numeric fields
    if (['maxMembers', 'monthlyContribution', 'minContribution', 'loanInterestRate'].includes(id)) {
      setFormData(prev => ({
        ...prev,
        [id]: value === '' ? 0 : Number(value)
      }))
    } else {
      // Handle text fields
      setFormData(prev => ({
        ...prev,
        [id]: value
      }))
    }
  }

  const handleSwitchChange = (id: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [id]: checked
    }))
  }

  const validateFormData = () => {
    const errors: string[] = []

    // Validate required fields
    if (!formData.name.trim()) {
      errors.push("Group name is required")
    }

    // Validate numeric fields
    if (formData.maxMembers <= 0) {
      errors.push("Maximum members must be greater than 0")
    }

    if (formData.monthlyContribution <= 0) {
      errors.push("Monthly contribution must be greater than 0")
    }

    if (formData.minContribution <= 0) {
      errors.push("Minimum contribution must be greater than 0")
    }

    if (formData.minContribution > formData.monthlyContribution) {
      errors.push("Minimum contribution cannot be greater than monthly contribution")
    }

    if (formData.loanInterestRate < 0) {
      errors.push("Loan interest rate cannot be negative")
    }

    if (!formData.description.trim()) {
      errors.push("Description is required")
    }

    if (!formData.groupRules.trim()) {
      errors.push("Group rules are required")
    }

    return errors
  }

  const handleSaveSettings = async () => {
    setIsSubmitting(true)
    try {
      // Validate form data
      const errors = validateFormData()
      if (errors.length > 0) {
        errors.forEach(error => toast.error(error))
        return
      }

      // Prepare data with proper types
      const updateData = {
        name: formData.name.trim(),
        maxMembers: parseInt(formData.maxMembers.toString()),
        monthlyContribution: parseFloat(formData.monthlyContribution.toString()),
        minContribution: parseFloat(formData.minContribution.toString()),
        loanInterestRate: parseFloat(formData.loanInterestRate.toString()),
        description: formData.description.trim(),
        groupRules: formData.groupRules.trim(),
        allowNewMembers: formData.allowNewMembers,
        requireKYC: formData.requireKYC,
      }

      const token = await getToken()
      const response = await fetch(`/api/cooperatives/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update cooperative")
      }

      // Update local state with the response data
      const updatedData = await response.json()
      setCooperative(updatedData)
      
      toast.success("Group settings saved successfully")
    } catch (err) {
      console.error("Error updating cooperative:", err)
      toast.error(err instanceof Error ? err.message : "Failed to save settings")
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatGroupRules = (rules: string) => {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rules;

    // Get the text content while preserving line breaks
    const textContent = tempDiv.innerText
      .replace(/\n\s*\n/g, '\n\n') // Normalize multiple line breaks
      .trim();

    return textContent;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (!cooperative) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Group not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Update the basic information for this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Group Name</Label>
              <Input 
                id="name" 
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxMembers">Maximum Members</Label>
              <Input 
                id="maxMembers" 
                type="number" 
                value={formData.maxMembers}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="monthlyContribution">Monthly Contribution (USD)</Label>
              <Input 
                id="monthlyContribution" 
                type="number" 
                value={formData.monthlyContribution}
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minContribution">Minimum Contribution (USD)</Label>
              <Input 
                id="minContribution" 
                type="number" 
                value={formData.minContribution}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="loanInterestRate">Loan Interest Rate (%)</Label>
              <Input 
                id="loanInterestRate" 
                type="number" 
                step="0.01" 
                value={formData.loanInterestRate}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="groupRules">Group Rules</Label>
            <Textarea
              id="groupRules"
              rows={5}
              value={formatGroupRules(formData.groupRules)}
              onChange={handleInputChange}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSaveSettings} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Group Preferences</CardTitle>
          <CardDescription>Configure additional settings for the group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="allowNewMembers">Allow new members to join</Label>
              <p className="text-sm text-muted-foreground">When enabled, new members can request to join this group</p>
            </div>
            <Switch 
              id="allowNewMembers" 
              checked={formData.allowNewMembers}
              onCheckedChange={(checked) => handleSwitchChange("allowNewMembers", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="requireKYC">Require KYC verification</Label>
              <p className="text-sm text-muted-foreground">
                When enabled, members must complete KYC verification before joining
              </p>
            </div>
            <Switch 
              id="requireKYC" 
              checked={formData.requireKYC}
              onCheckedChange={(checked) => handleSwitchChange("requireKYC", checked)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSaveSettings} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Preferences"}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
          <CardDescription>Destructive actions for this group</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-destructive/50 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-medium">Archive Group</h3>
                <p className="text-sm text-muted-foreground">
                  This will archive the group and make it inactive. All data will be preserved.
                </p>
              </div>
              <Button variant="destructive">Archive Group</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

