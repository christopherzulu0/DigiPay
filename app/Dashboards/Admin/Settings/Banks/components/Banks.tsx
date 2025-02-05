'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Loader2, PlusCircle, Pencil, Trash2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface Bank {
  id: number
  name: string
  sortCode: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export default function Banks() {
  const { toast } = useToast()
  const [banks, setBanks] = useState<Bank[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingBank, setEditingBank] = useState<Bank | null>(null)
  const [deletingBank, setDeletingBank] = useState<Bank | null>(null)
  
  // Form states
  const [bankName, setBankName] = useState("")
  const [sortCode, setSortCode] = useState("")

  // Fetch banks
  useEffect(() => {
    fetchBanks()
  }, [])

  const fetchBanks = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/banks')
      if (!response.ok) {
        throw new Error('Failed to fetch banks')
      }
      const data = await response.json()
      setBanks(data)
    } catch (error) {
      console.error('Error fetching banks:', error)
      setError('Failed to fetch banks')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/banks', {
        method: editingBank ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingBank?.id,
          name: bankName,
          sortCode,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to save bank')
      }

      toast({
        title: "Success",
        description: `Bank ${editingBank ? 'updated' : 'added'} successfully`,
      })

      // Reset form
      setBankName("")
      setSortCode("")
      setEditingBank(null)
      
      // Refresh banks list
      fetchBanks()

    } catch (error) {
      console.error('Error saving bank:', error)
      setError(error instanceof Error ? error.message : 'Failed to save bank')
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save bank',
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (bank: Bank) => {
    setEditingBank(bank)
    setBankName(bank.name)
    setSortCode(bank.sortCode)
  }

  const handleToggleActive = async (bank: Bank) => {
    try {
      const response = await fetch(`/api/banks/${bank.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...bank,
          isActive: !bank.isActive
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update bank status')
      }

      toast({
        title: "Success",
        description: `Bank ${bank.name} ${!bank.isActive ? 'activated' : 'deactivated'} successfully`,
      })

      fetchBanks()

    } catch (error) {
      console.error('Error updating bank status:', error)
      toast({
        title: "Error",
        description: 'Failed to update bank status',
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (bank: Bank) => {
    try {
      const response = await fetch(`/api/banks/${bank.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete bank')
      }

      toast({
        title: "Success",
        description: `Bank ${bank.name} deleted successfully`,
      })

      fetchBanks()
    } catch (error) {
      console.error('Error deleting bank:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to delete bank',
        variant: "destructive",
      })
    } finally {
      setDeletingBank(null)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manage Banks</CardTitle>
          <CardDescription>
            Add and manage banks and their sort codes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Enter bank name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sortCode">Sort Code</Label>
                <Input
                  id="sortCode"
                  value={sortCode}
                  onChange={(e) => setSortCode(e.target.value)}
                  placeholder="Enter sort code"
                  required
                />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {editingBank ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  {editingBank ? (
                    <>
                      <Pencil className="mr-2 h-4 w-4" />
                      Update Bank
                    </>
                  ) : (
                    <>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Bank
                    </>
                  )}
                </>
              )}
            </Button>
          </form>

          <div className="mt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bank Name</TableHead>
                  <TableHead>Sort Code</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                      Loading banks...
                    </TableCell>
                  </TableRow>
                ) : banks.length > 0 ? (
                  banks.map((bank) => (
                    <TableRow key={bank.id}>
                      <TableCell>{bank.name}</TableCell>
                      <TableCell>{bank.sortCode}</TableCell>
                      <TableCell>
                        <Switch
                          checked={bank.isActive}
                          onCheckedChange={() => handleToggleActive(bank)}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(bank.updatedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(bank)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Bank</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {bank.name}? This action cannot be undone if the bank has no associated accounts.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(bank)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No banks found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 