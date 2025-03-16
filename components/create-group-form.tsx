"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PiggyBank, Upload } from "lucide-react"

export function CreateGroupForm() {
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    // Simulating form submission
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsLoading(false)
    alert("Group created successfully!")
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          <PiggyBank className="mr-2 h-6 w-6" />
          Create a New Cooperative Group
        </CardTitle>
        <CardDescription>Fill in the details to create your new cooperative group.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Group Name</Label>
            <Input id="name" name="name" placeholder="Enter group name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthlyContribution">Monthly Contribution (USD)</Label>
            <Input
              id="monthlyContribution"
              name="monthlyContribution"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" placeholder="Describe your cooperative group" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="termsAndConditions">Terms and Conditions</Label>
            <Textarea
              id="termsAndConditions"
              name="termsAndConditions"
              placeholder="Enter group terms and conditions"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo">Group Logo</Label>
            <div className="flex items-center space-x-2">
              <Input id="logo" name="logo" type="file" accept="image/*" className="hidden" />
              <Button type="button" variant="outline" onClick={() => document.getElementById("logo")?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Logo
              </Button>
              <span className="text-sm text-muted-foreground">No file chosen</span>
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Group"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

