"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { Search, Plus, RefreshCw, MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { format } from "date-fns"

type Agreement = {
  id: number
  name: string
  type: string
  rate: string
  partnerId: string
  partner?: GatewayPartner
  startDate: string
  endDate: string
  status: "Active" | "Inactive"
}

type GatewayPartner = {
  id: string
  name: string
  status: string
}

export function CommissionAgreements() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingAgreement, setEditingAgreement] = useState<Agreement | null>(null)
  const [newAgreement, setNewAgreement] = useState({
    name: "",
    type: "",
    rate: "",
    partnerId: "",
    startDate: "",
    endDate: "",
  })

  const queryClient = useQueryClient()

  // Fetch agreements
  const { data: agreements = [], isLoading: isLoadingAgreements } = useQuery({
    queryKey: ["agreements"],
    queryFn: async () => {
      const response = await fetch("/api/commission-agreements")
      if (!response.ok) {
        throw new Error("Failed to fetch agreements")
      }
      return response.json()
    },
  })

  // Fetch partners
  const { data: partners = [], isLoading: isLoadingPartners } = useQuery({
    queryKey: ["partners"],
    queryFn: async () => {
      const response = await fetch("/api/gateway-partners")
      if (!response.ok) {
        throw new Error("Failed to fetch partners")
      }
      return response.json()
    },
  })

  // Add agreement mutation
  const addAgreementMutation = useMutation({
    mutationFn: async (agreement: Omit<Agreement, "id" | "status" | "partner">) => {
      const response = await fetch("/api/commission-agreements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(agreement),
      })
      if (!response.ok) {
        throw new Error("Failed to add agreement")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] })
      toast.success("Agreement added successfully")
      setIsAddDialogOpen(false)
      setNewAgreement({
        name: "",
        type: "",
        rate: "",
        partnerId: "",
        startDate: "",
        endDate: "",
      })
    },
    onError: (error) => {
      toast.error("Failed to add agreement")
      console.error("Error adding agreement:", error)
    },
  })

  // Delete agreement mutation
  const deleteAgreementMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/commission-agreements/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete agreement")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] })
      toast.success("Agreement deleted successfully")
    },
    onError: (error) => {
      toast.error("Failed to delete agreement")
      console.error("Error deleting agreement:", error)
    },
  })

  // Update agreement status mutation
  const updateAgreementStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "Active" | "Inactive" }) => {
      const response = await fetch(`/api/commission-agreements/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) {
        throw new Error("Failed to update agreement status")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] })
      toast.success("Agreement status updated successfully")
    },
    onError: (error) => {
      toast.error("Failed to update agreement status")
      console.error("Error updating agreement status:", error)
    },
  })

  // Update agreement mutation
  const updateAgreementMutation = useMutation({
    mutationFn: async (agreement: Agreement) => {
      const response = await fetch(`/api/commission-agreements/${agreement.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: agreement.name,
          type: agreement.type,
          rate: agreement.rate,
          partnerId: agreement.partnerId,
          startDate: agreement.startDate,
          endDate: agreement.endDate,
        }),
      })
      if (!response.ok) {
        throw new Error("Failed to update agreement")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] })
      toast.success("Agreement updated successfully")
      setIsEditDialogOpen(false)
      setEditingAgreement(null)
    },
    onError: (error) => {
      toast.error("Failed to update agreement")
      console.error("Error updating agreement:", error)
    },
  })

  const handleAddAgreement = () => {
    addAgreementMutation.mutate(newAgreement)
  }

  const handleDeleteAgreement = (id: number) => {
    if (window.confirm("Are you sure you want to delete this agreement?")) {
      deleteAgreementMutation.mutate(id)
    }
  }

  const handleUpdateStatus = (id: number, currentStatus: "Active" | "Inactive") => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active"
    updateAgreementStatusMutation.mutate({ id, status: newStatus })
  }

  const handleEditAgreement = (agreement: Agreement) => {
    setEditingAgreement(agreement)
    setIsEditDialogOpen(true)
  }

  const handleUpdateAgreement = () => {
    if (editingAgreement) {
      updateAgreementMutation.mutate(editingAgreement)
    }
  }

  const filteredAgreements = agreements.filter((agreement: Agreement) => {
    const matchesSearch = agreement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agreement.partner?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agreement.type.toLowerCase().includes(searchQuery.toLowerCase())

    if (activeTab === "all") return matchesSearch
    if (activeTab === "gateway") return matchesSearch && agreement.partner?.name === "Gateway Partner"
    if (activeTab === "digipay") return matchesSearch && agreement.partner?.name === "DigiPay"
    if (activeTab === "active") return matchesSearch && agreement.status === "Active"
    if (activeTab === "inactive") return matchesSearch && agreement.status === "Inactive"

    return matchesSearch
  })

  const isLoading = isLoadingAgreements || isLoadingPartners

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search agreements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
            <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Agreement
              </Button>
            </DialogTrigger>
          <DialogContent>
              <DialogHeader>
              <DialogTitle>Add New Agreement</DialogTitle>
              <DialogDescription>Create a new commission agreement</DialogDescription>
              </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Agreement Name</Label>
                    <Input 
                  id="name"
                      value={newAgreement.name}
                  onChange={(e) => setNewAgreement({ ...newAgreement, name: e.target.value })}
                    />
                  </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Agreement Type</Label>
                    <Select 
                      value={newAgreement.type} 
                  onValueChange={(value) => setNewAgreement({ ...newAgreement, type: value })}
                    >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                    <SelectItem value="Fixed">Fixed</SelectItem>
                        <SelectItem value="Percentage">Percentage</SelectItem>
                        <SelectItem value="Fixed + Percentage">Fixed + Percentage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
              <div className="grid gap-2">
                <Label htmlFor="rate">Rate</Label>
                    <Input 
                      id="rate" 
                      value={newAgreement.rate}
                  onChange={(e) => setNewAgreement({ ...newAgreement, rate: e.target.value })}
                  placeholder={newAgreement.type === "Fixed + Percentage" ? "e.g., $500 + 1.5%" : "Enter rate"}
                    />
                  </div>
              <div className="grid gap-2">
                <Label htmlFor="partner">Partner</Label>
                <Select
                  value={newAgreement.partnerId}
                  onValueChange={(value) => setNewAgreement({ ...newAgreement, partnerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {partners.map((partner: GatewayPartner) => (
                      <SelectItem key={partner.id} value={partner.id}>
                        {partner.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                </div>
              <div className="grid gap-2">
                <Label htmlFor="startDate">Start Date</Label>
                    <Input 
                  id="startDate"
                      type="date" 
                      value={newAgreement.startDate}
                  onChange={(e) => setNewAgreement({ ...newAgreement, startDate: e.target.value })}
                    />
                  </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">End Date</Label>
                    <Input 
                  id="endDate"
                      type="date" 
                      value={newAgreement.endDate}
                  onChange={(e) => setNewAgreement({ ...newAgreement, endDate: e.target.value })}
                />
                </div>
              </div>
              <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddAgreement}>Add Agreement</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Agreements</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>All Agreements</CardTitle>
              <CardDescription>Manage all commission agreements for gateway partners and DigiPay</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-40">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agreement Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Partner</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAgreements.map((agreement: Agreement) => (
                      <TableRow key={agreement.id}>
                        <TableCell className="font-medium">{agreement.name}</TableCell>
                        <TableCell>{agreement.type}</TableCell>
                        <TableCell>{agreement.rate}</TableCell>
                        <TableCell>{agreement.partner?.name}</TableCell>
                        <TableCell>{format(new Date(agreement.startDate), "MMM d, yyyy")}</TableCell>
                        <TableCell>{format(new Date(agreement.endDate), "MMM d, yyyy")}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              agreement.status === "Active"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                            }`}
                          >
                            {agreement.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEditAgreement(agreement)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDeleteAgreement(agreement.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleUpdateStatus(agreement.id, agreement.status)}>
                                {agreement.status === "Active" ? "Deactivate" : "Activate"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Agreement</DialogTitle>
            <DialogDescription>Update the commission agreement details</DialogDescription>
          </DialogHeader>
          {editingAgreement && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Agreement Name</Label>
                <Input
                  id="edit-name"
                  value={editingAgreement.name}
                  onChange={(e) => setEditingAgreement({ ...editingAgreement, name: e.target.value })}
                />
                </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-type">Agreement Type</Label>
                <Select
                  value={editingAgreement.type}
                  onValueChange={(value) => setEditingAgreement({ ...editingAgreement, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fixed">Fixed</SelectItem>
                    <SelectItem value="Percentage">Percentage</SelectItem>
                    <SelectItem value="Fixed + Percentage">Fixed + Percentage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-rate">Rate</Label>
                <Input
                  id="edit-rate"
                  value={editingAgreement.rate}
                  onChange={(e) => setEditingAgreement({ ...editingAgreement, rate: e.target.value })}
                  placeholder={editingAgreement.type === "Fixed + Percentage" ? "e.g., $500 + 1.5%" : "Enter rate"}
                />
                </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-partner">Partner</Label>
                <Select
                  value={editingAgreement.partnerId}
                  onValueChange={(value) => setEditingAgreement({ ...editingAgreement, partnerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {partners.map((partner: GatewayPartner) => (
                      <SelectItem key={partner.id} value={partner.id}>
                        {partner.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-startDate">Start Date</Label>
                <Input
                  id="edit-startDate"
                  type="date"
                  value={editingAgreement.startDate.split('T')[0]}
                  onChange={(e) => setEditingAgreement({ ...editingAgreement, startDate: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-endDate">End Date</Label>
                <Input
                  id="edit-endDate"
                  type="date"
                  value={editingAgreement.endDate.split('T')[0]}
                  onChange={(e) => setEditingAgreement({ ...editingAgreement, endDate: e.target.value })}
                />
              </div>
                </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
                                </Button>
            <Button onClick={handleUpdateAgreement}>Update Agreement</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

