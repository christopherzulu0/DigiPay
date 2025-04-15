"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Copy, Edit, Trash, Users, DollarSign, Clock, Tag } from "lucide-react"
import { toast } from "sonner"

const templates = [
  {
    id: "1",
    name: "Savings Group",
    description: "Standard savings group with monthly contributions and loans",
    category: "Savings",
    minContribution: 50,
    interestRate: 5,
    maxLoanMultiplier: 3,
    contributionFrequency: "Monthly",
    usageCount: 24,
  },
  {
    id: "2",
    name: "Investment Club",
    description: "Group focused on pooled investments with quarterly distributions",
    category: "Investment",
    minContribution: 100,
    interestRate: 0,
    maxLoanMultiplier: 0,
    contributionFrequency: "Monthly",
    usageCount: 18,
  },
  {
    id: "3",
    name: "Community Cooperative",
    description: "Community-based group with flexible contributions and community projects",
    category: "Community",
    minContribution: 25,
    interestRate: 3,
    maxLoanMultiplier: 2,
    contributionFrequency: "Monthly",
    usageCount: 15,
  },
  {
    id: "4",
    name: "Business Funding Circle",
    description: "Group focused on funding small business ventures",
    category: "Business",
    minContribution: 200,
    interestRate: 8,
    maxLoanMultiplier: 2,
    contributionFrequency: "Monthly",
    usageCount: 12,
  },
  {
    id: "5",
    name: "Education Fund",
    description: "Group dedicated to saving for educational expenses",
    category: "Education",
    minContribution: 75,
    interestRate: 2,
    maxLoanMultiplier: 1.5,
    contributionFrequency: "Monthly",
    usageCount: 9,
  },
]

export function GroupTemplates() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newTemplateName, setNewTemplateName] = useState("")

  const filteredTemplates = templates.filter(
    (template) =>
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (selectedCategory === "all" || template.category === selectedCategory),
  )

  const handleCreateTemplate = () => {
    if (!newTemplateName) {
      toast.error("Please enter a template name")
      return
    }

    toast.success(`Template "${newTemplateName}" created successfully`)
    setIsCreateDialogOpen(false)
    setNewTemplateName("")
  }

  const handleUseTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      toast.success(`Using template: ${template.name}`)
    }
  }

  const categories = ["Savings", "Investment", "Community", "Business", "Education"]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Group Templates</CardTitle>
              <CardDescription>Create and manage reusable group templates</CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Template</DialogTitle>
                  <DialogDescription>Create a new template for quick group creation</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="template-name">Template Name</Label>
                    <Input
                      id="template-name"
                      placeholder="Enter template name"
                      value={newTemplateName}
                      onChange={(e) => setNewTemplateName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="template-category">Category</Label>
                    <select
                      id="template-category"
                      className="w-full rounded-md border border-input bg-background px-3 py-2"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="template-description">Description</Label>
                    <Input id="template-description" placeholder="Enter template description" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="min-contribution">Min. Contribution ($)</Label>
                      <Input id="min-contribution" type="number" defaultValue="50" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interest-rate">Interest Rate (%)</Label>
                      <Input id="interest-rate" type="number" step="0.1" defaultValue="5.0" />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTemplate}>Create Template</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full sm:w-auto">
              <TabsList className="w-full grid grid-cols-3 sm:w-auto sm:grid-cols-6">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="Savings">Savings</TabsTrigger>
                <TabsTrigger value="Investment">Investment</TabsTrigger>
                <TabsTrigger value="Community">Community</TabsTrigger>
                <TabsTrigger value="Business">Business</TabsTrigger>
                <TabsTrigger value="Education">Education</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <Card key={template.id}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <Badge variant="outline">{template.category}</Badge>
                  </div>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Min. Contribution</p>
                        <p className="text-sm font-medium">${template.minContribution}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Frequency</p>
                        <p className="text-sm font-medium">{template.contributionFrequency}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Interest Rate</p>
                        <p className="text-sm font-medium">{template.interestRate}%</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Usage</p>
                        <p className="text-sm font-medium">{template.usageCount} groups</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between pt-2">
                  <Button variant="outline" size="sm" onClick={() => handleUseTemplate(template.id)}>
                    <Copy className="mr-2 h-3 w-3" />
                    Use Template
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

