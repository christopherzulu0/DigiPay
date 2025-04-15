"use client"

import { useState } from "react"
import { Plus, MoreHorizontal, Edit, Trash, CheckCircle, XCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

// Mock data - would be replaced with real API calls
const mockGateways = [
  {
    id: "gateway1",
    name: "Paystack",
    type: "online",
    status: "active",
    feeStructure: "2.5% + ₦100",
    transactionLimit: "₦10,000,000",
    lastSync: "2023-03-15T10:30:00",
    apiKey: "sk_test_***********************",
    publicKey: "pk_test_***********************",
    webhookUrl: "https://example.com/webhooks/paystack",
    testMode: true,
  },
  {
    id: "gateway2",
    name: "Flutterwave",
    type: "online",
    status: "active",
    feeStructure: "2.8% + ₦150",
    transactionLimit: "₦5,000,000",
    lastSync: "2023-03-14T14:45:00",
    apiKey: "FLWSECK_TEST_***********************",
    publicKey: "FLWPUBK_TEST_***********************",
    webhookUrl: "https://example.com/webhooks/flutterwave",
    testMode: true,
  },
  {
    id: "gateway3",
    name: "Bank Transfer",
    type: "manual",
    status: "active",
    feeStructure: "0%",
    transactionLimit: "Unlimited",
    lastSync: null,
    accountNumber: "0123456789",
    bankName: "First Bank",
    accountName: "Flowers & Saints Ltd",
  },
  {
    id: "gateway4",
    name: "Cash",
    type: "manual",
    status: "active",
    feeStructure: "0%",
    transactionLimit: "₦1,000,000",
    lastSync: null,
  },
  {
    id: "gateway5",
    name: "Stripe",
    type: "online",
    status: "inactive",
    feeStructure: "2.9% + ₦200",
    transactionLimit: "₦20,000,000",
    lastSync: null,
    apiKey: "",
    publicKey: "",
    webhookUrl: "",
    testMode: true,
  },
]

export function PaymentGateways() {
  const [gateways, setGateways] = useState(mockGateways)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedGateway, setSelectedGateway] = useState(null)
  const [newGateway, setNewGateway] = useState({
    name: "",
    type: "online",
    status: "active",
    feeStructure: "",
    transactionLimit: "",
    apiKey: "",
    publicKey: "",
    webhookUrl: "",
    testMode: true,
  })

  const handleAddGateway = () => {
    const gatewayToAdd = {
      ...newGateway,
      id: `gateway${gateways.length + 1}`,
      lastSync: null,
    }

    setGateways([...gateways, gatewayToAdd])
    setIsAddDialogOpen(false)
    setNewGateway({
      name: "",
      type: "online",
      status: "active",
      feeStructure: "",
      transactionLimit: "",
      apiKey: "",
      publicKey: "",
      webhookUrl: "",
      testMode: true,
    })
  }

  const handleEditGateway = () => {
    const updatedGateways = gateways.map((gateway) => (gateway.id === selectedGateway.id ? selectedGateway : gateway))

    setGateways(updatedGateways)
    setIsEditDialogOpen(false)
    setSelectedGateway(null)
  }

  const handleDeleteGateway = (id) => {
    const updatedGateways = gateways.filter((gateway) => gateway.id !== id)
    setGateways(updatedGateways)
  }

  const handleToggleStatus = (id) => {
    const updatedGateways = gateways.map((gateway) => {
      if (gateway.id === id) {
        return {
          ...gateway,
          status: gateway.status === "active" ? "inactive" : "active",
        }
      }
      return gateway
    })

    setGateways(updatedGateways)
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Active</Badge>
      case "inactive":
        return <Badge variant="secondary">Inactive</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Payment Gateways</h3>
          <p className="text-sm text-muted-foreground">Manage your payment gateway integrations</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Gateway
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Fee Structure</TableHead>
              <TableHead>Transaction Limit</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Sync</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gateways.map((gateway) => (
              <TableRow key={gateway.id}>
                <TableCell className="font-medium">{gateway.name}</TableCell>
                <TableCell className="capitalize">{gateway.type}</TableCell>
                <TableCell>{gateway.feeStructure}</TableCell>
                <TableCell>{gateway.transactionLimit}</TableCell>
                <TableCell>{getStatusBadge(gateway.status)}</TableCell>
                <TableCell>
                  {gateway.lastSync ? (
                    new Date(gateway.lastSync).toLocaleString()
                  ) : (
                    <span className="text-muted-foreground">Never</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedGateway(gateway)
                          setIsEditDialogOpen(true)
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Gateway
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleStatus(gateway.id)}>
                        {gateway.status === "active" ? (
                          <>
                            <XCircle className="mr-2 h-4 w-4" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Activate
                          </>
                        )}
                      </DropdownMenuItem>
                      {gateway.type === "online" && gateway.status === "active" && (
                        <DropdownMenuItem>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Sync Transactions
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteGateway(gateway.id)}>
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Gateway
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {gateways.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                  No payment gateways configured
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Payment Gateway</DialogTitle>
            <DialogDescription>Configure a new payment gateway for your organization</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Gateway Name</Label>
              <Input
                id="name"
                value={newGateway.name}
                onChange={(e) => setNewGateway({ ...newGateway, name: e.target.value })}
                placeholder="e.g., Paystack, Flutterwave"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="type">Gateway Type</Label>
              <Select value={newGateway.type} onValueChange={(value) => setNewGateway({ ...newGateway, type: value })}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online (API-based)</SelectItem>
                  <SelectItem value="manual">Manual (Bank Transfer, Cash)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="feeStructure">Fee Structure</Label>
              <Input
                id="feeStructure"
                value={newGateway.feeStructure}
                onChange={(e) => setNewGateway({ ...newGateway, feeStructure: e.target.value })}
                placeholder="e.g., 2.5% + ₦100"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="transactionLimit">Transaction Limit</Label>
              <Input
                id="transactionLimit"
                value={newGateway.transactionLimit}
                onChange={(e) => setNewGateway({ ...newGateway, transactionLimit: e.target.value })}
                placeholder="e.g., ₦10,000,000"
              />
            </div>

            {newGateway.type === "online" && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    value={newGateway.apiKey}
                    onChange={(e) => setNewGateway({ ...newGateway, apiKey: e.target.value })}
                    placeholder="Enter API key"
                    type="password"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="publicKey">Public Key</Label>
                  <Input
                    id="publicKey"
                    value={newGateway.publicKey}
                    onChange={(e) => setNewGateway({ ...newGateway, publicKey: e.target.value })}
                    placeholder="Enter public key"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="webhookUrl">Webhook URL</Label>
                  <Input
                    id="webhookUrl"
                    value={newGateway.webhookUrl}
                    onChange={(e) => setNewGateway({ ...newGateway, webhookUrl: e.target.value })}
                    placeholder="https://example.com/webhooks/gateway"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="testMode"
                    checked={newGateway.testMode}
                    onCheckedChange={(checked) => setNewGateway({ ...newGateway, testMode: checked })}
                  />
                  <Label htmlFor="testMode">Test Mode</Label>
                </div>
              </>
            )}

            {newGateway.type === "manual" && newGateway.name?.toLowerCase().includes("bank") && (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    value={newGateway.accountNumber || ""}
                    onChange={(e) => setNewGateway({ ...newGateway, accountNumber: e.target.value })}
                    placeholder="Enter account number"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={newGateway.bankName || ""}
                    onChange={(e) => setNewGateway({ ...newGateway, bankName: e.target.value })}
                    placeholder="Enter bank name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="accountName">Account Name</Label>
                  <Input
                    id="accountName"
                    value={newGateway.accountName || ""}
                    onChange={(e) => setNewGateway({ ...newGateway, accountName: e.target.value })}
                    placeholder="Enter account name"
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddGateway}>Add Gateway</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Payment Gateway</DialogTitle>
            <DialogDescription>Update your payment gateway configuration</DialogDescription>
          </DialogHeader>
          {selectedGateway && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Gateway Name</Label>
                <Input
                  id="edit-name"
                  value={selectedGateway.name}
                  onChange={(e) => setSelectedGateway({ ...selectedGateway, name: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-feeStructure">Fee Structure</Label>
                <Input
                  id="edit-feeStructure"
                  value={selectedGateway.feeStructure}
                  onChange={(e) => setSelectedGateway({ ...selectedGateway, feeStructure: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-transactionLimit">Transaction Limit</Label>
                <Input
                  id="edit-transactionLimit"
                  value={selectedGateway.transactionLimit}
                  onChange={(e) => setSelectedGateway({ ...selectedGateway, transactionLimit: e.target.value })}
                />
              </div>

              {selectedGateway.type === "online" && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-apiKey">API Key</Label>
                    <Input
                      id="edit-apiKey"
                      value={selectedGateway.apiKey}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, apiKey: e.target.value })}
                      type="password"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="edit-publicKey">Public Key</Label>
                    <Input
                      id="edit-publicKey"
                      value={selectedGateway.publicKey}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, publicKey: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="edit-webhookUrl">Webhook URL</Label>
                    <Input
                      id="edit-webhookUrl"
                      value={selectedGateway.webhookUrl}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, webhookUrl: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      id="edit-testMode"
                      checked={selectedGateway.testMode}
                      onCheckedChange={(checked) => setSelectedGateway({ ...selectedGateway, testMode: checked })}
                    />
                    <Label htmlFor="edit-testMode">Test Mode</Label>
                  </div>
                </>
              )}

              {selectedGateway.type === "manual" && selectedGateway.name?.toLowerCase().includes("bank") && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-accountNumber">Account Number</Label>
                    <Input
                      id="edit-accountNumber"
                      value={selectedGateway.accountNumber || ""}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, accountNumber: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="edit-bankName">Bank Name</Label>
                    <Input
                      id="edit-bankName"
                      value={selectedGateway.bankName || ""}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, bankName: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="edit-accountName">Account Name</Label>
                    <Input
                      id="edit-accountName"
                      value={selectedGateway.accountName || ""}
                      onChange={(e) => setSelectedGateway({ ...selectedGateway, accountName: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditGateway}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

