'use client'

import React,{ useState, useEffect } from 'react'
import { useUser } from "@clerk/nextjs"
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { SkeletonLoader } from '@/app/components/SkeletonLoader'

// Schema for bank accounts
const bankAccountSchema = z.object({
  accountName: z.string().min(2, "Account name is required"),
  accountNumber: z.string().min(5, "Account number is required"),
  bankName: z.string().min(2, "Bank name is required"),
  sortCode: z.string().optional(),
  bankId: z.number().min(1, "Please select a bank")
})

// Schema for mobile money accounts
const mobileMoneySchema = z.object({
  network: z.string().min(2, "Network is required"),
  accountNumber: z.string().min(10, "Account number must be at least 10 digits"),
})

type BankAccountFormValues = z.infer<typeof bankAccountSchema>
type MobileMoneyFormValues = z.infer<typeof mobileMoneySchema>

interface BankAccount {
  id: number
  accountName: string
  accountNumber: string
  bankName: string
  sortCode: string
}

interface MobileMoneyAccount {
  id: number
  network: string
  accountNumber: string
}

interface Bank {
  id: number
  name: string
  sortCode: string
  isActive: boolean
}

// Create a client
const queryClient = new QueryClient()

function AccountsContent() {
  const [activeTab, setActiveTab] = useState<'bank' | 'mobile'>('bank')
  const [isBankDialogOpen, setIsBankDialogOpen] = useState(false)
  const [isMobileDialogOpen, setIsMobileDialogOpen] = useState(false)
  const [editingBankAccount, setEditingBankAccount] = useState<BankAccount | null>(null)
  const [editingMobileAccount, setEditingMobileAccount] = useState<MobileMoneyAccount | null>(null)
  const [banks, setBanks] = useState<Bank[]>([])
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null)

  const { user } = useUser()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  // Bank account form
  const bankForm = useForm<BankAccountFormValues>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: {
      accountName: '',
      accountNumber: '',
      bankName: '',
      sortCode: '',
      bankId: 0
    },
  })

  // Mobile money form
  const mobileForm = useForm<MobileMoneyFormValues>({
    resolver: zodResolver(mobileMoneySchema),
    defaultValues: {
      network: '',
      accountNumber: '',
    },
  })

  // Queries
  const { data: bankAccounts } = useQuery({
    queryKey: ['bankAccounts', user?.id],
    queryFn: async () => {
      const { data } = await axios.get('/api/bank-accounts')
      return data
    },
    enabled: !!user,
  })

  const { data: mobileAccounts } = useQuery({
    queryKey: ['mobileAccounts', user?.id],
    queryFn: async () => {
      const { data } = await axios.get('/api/mobile-money-accounts')
      return data
    },
    enabled: !!user,
  })

  // Add banks query
  const { data: availableBanks } = useQuery({
    queryKey: ['banks'],
    queryFn: async () => {
      const { data } = await axios.get('/api/banks')
      return data as Bank[]
    }
  })

  // Mutations
  const bankAccountMutation = useMutation({
    mutationFn: async (data: BankAccountFormValues) => {
      if (!data.bankId) {
        throw new Error('Please select a bank')
      }
      
      const payload = {
        accountName: data.accountName,
        accountNumber: data.accountNumber,
        bankId: data.bankId
      }
      
      if (editingBankAccount) {
        return axios.put(`/api/bank-accounts/${editingBankAccount.id}`, payload)
      }
      return axios.post('/api/bank-accounts', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts', user?.id] })
      setIsBankDialogOpen(false)
      setEditingBankAccount(null)
      setSelectedBank(null)
      bankForm.reset()
      toast({
        title: "Success",
        description: `Bank account ${editingBankAccount ? 'updated' : 'added'} successfully`,
      })
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || 'Failed to save bank account',
        variant: "destructive",
      })
    }
  })

  const mobileAccountMutation = useMutation({
    mutationFn: async (data: MobileMoneyFormValues) => {
      if (editingMobileAccount) {
        return axios.put(`/api/mobile-money-accounts/${editingMobileAccount.id}`, data)
      }
      return axios.post('/api/mobile-money-accounts', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mobileAccounts', user?.id] })
      setIsMobileDialogOpen(false)
      setEditingMobileAccount(null)
      mobileForm.reset()
      toast({
        title: "Success",
        description: `Mobile money account ${editingMobileAccount ? 'updated' : 'added'} successfully`,
      })
    },
  })

  // Delete mutations
  const deleteBankAccountMutation = useMutation({
    mutationFn: async (id: number) => {
      return axios.delete(`/api/bank-accounts/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts', user?.id] })
      toast({
        title: "Success",
        description: "Bank account removed successfully",
      })
    },
  })

  const deleteMobileAccountMutation = useMutation({
    mutationFn: async (id: number) => {
      return axios.delete(`/api/mobile-money-accounts/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mobileAccounts', user?.id] })
      toast({
        title: "Success",
        description: "Mobile money account removed successfully",
      })
    },
  })

  // Handle form submissions
  const onBankSubmit = async (data: BankAccountFormValues) => {
    try {
      const payload = {
        accountName: data.accountName,
        accountNumber: data.accountNumber,
        bankId: data.bankId
      }
      await bankAccountMutation.mutateAsync(payload)
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  const onMobileSubmit = async (data: MobileMoneyFormValues) => {
    await mobileAccountMutation.mutateAsync(data)
  }

  // Update bank form to handle bank selection
  const handleBankSelect = (bankName: string) => {
    const bank = availableBanks?.find(b => b.name === bankName)
    if (bank) {
      setSelectedBank(bank)
      bankForm.setValue("bankName", bank.name, { shouldValidate: true })
      bankForm.setValue("sortCode", bank.sortCode, { shouldValidate: true })
      bankForm.setValue("bankId", bank.id, { shouldValidate: true })
      bankForm.trigger(["bankName", "sortCode", "bankId"])
    }
  }

  // Add useEffect to update form when editing
  useEffect(() => {
    if (editingBankAccount) {
      bankForm.reset({
        accountName: editingBankAccount.accountName,
        accountNumber: editingBankAccount.accountNumber,
        bankName: editingBankAccount.bankName,
        sortCode: editingBankAccount.sortCode
      })
      const bank = availableBanks?.find(b => b.name === editingBankAccount.bankName)
      if (bank) {
        setSelectedBank(bank)
      }
    }
  }, [editingBankAccount, availableBanks])

  if (!user) {
    return <SkeletonLoader/>
  }

  return (
      <>
      
        <Card>
      <CardHeader>
        <CardTitle>Linked Accounts</CardTitle>
        <CardDescription>Manage your linked bank and mobile money accounts</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'bank' | 'mobile')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="bank">Bank Accounts</TabsTrigger>
            <TabsTrigger value="mobile">Mobile Money</TabsTrigger>
          </TabsList>
          <TabsContent value="bank" className="mt-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account Name</TableHead>
                    <TableHead className="hidden md:table-cell">Account Number</TableHead>
                    <TableHead className="hidden md:table-cell">Bank Name</TableHead>
                    <TableHead className="hidden md:table-cell">Sort Code</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bankAccounts?.map((account: BankAccount) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.accountName}</TableCell>
                      <TableCell className="hidden md:table-cell">{account.accountNumber}</TableCell>
                      <TableCell className="hidden md:table-cell">{account.bankName}</TableCell>
                      <TableCell className="hidden md:table-cell">{account.sortCode}</TableCell>
                      <TableCell>
                        <div className="flex flex-col space-y-2 md:flex-row md:space-x-2 md:space-y-0">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full md:w-auto"
                            onClick={() => {
                              setEditingBankAccount(account)
                              setIsBankDialogOpen(true)
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full md:w-auto"
                            onClick={() => deleteBankAccountMutation.mutate(account.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Button
              className="mt-4 w-full md:w-auto"
              onClick={() => {
                setEditingBankAccount(null)
                setIsBankDialogOpen(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Bank Account
            </Button>
          </TabsContent>
          <TabsContent value="mobile" className="mt-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Network</TableHead>
                    <TableHead className="hidden md:table-cell">Account Number</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mobileAccounts?.map((account: MobileMoneyAccount) => (
                    <TableRow key={account.id}>
                      <TableCell>{account.network}</TableCell>
                      <TableCell className="hidden md:table-cell">{account.accountNumber}</TableCell>
                      <TableCell>
                        <div className="flex flex-col space-y-2 md:flex-row md:space-x-2 md:space-y-0">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full md:w-auto"
                            onClick={() => {
                              setEditingMobileAccount(account)
                              setIsMobileDialogOpen(true)
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full md:w-auto"
                            onClick={() => deleteMobileAccountMutation.mutate(account.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Button
              className="mt-4 w-full md:w-auto"
              onClick={() => {
                setEditingMobileAccount(null)
                setIsMobileDialogOpen(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Mobile Money Account
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>

        {/* Bank Account Dialog */}
        <Dialog open={isBankDialogOpen} onOpenChange={(open) => {
          setIsBankDialogOpen(open)
          if (!open) {
            setSelectedBank(null)
            bankForm.reset()
          }
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingBankAccount ? 'Edit Bank Account' : 'Add Bank Account'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={bankForm.handleSubmit(onBankSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountName">Account Name</Label>
                <Input {...bankForm.register("accountName")} />
                {bankForm.formState.errors.accountName && (
                  <p className="text-sm text-destructive">{bankForm.formState.errors.accountName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input {...bankForm.register("accountNumber")} />
                {bankForm.formState.errors.accountNumber && (
                  <p className="text-sm text-destructive">{bankForm.formState.errors.accountNumber.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Select
                  onValueChange={handleBankSelect}
                  value={selectedBank?.name || ""}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBanks?.filter(bank => bank.isActive).map((bank) => (
                      <SelectItem key={bank.id} value={bank.name}>
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" {...bankForm.register("bankId")} />
                {bankForm.formState.errors.bankName && (
                  <p className="text-sm text-destructive">{bankForm.formState.errors.bankName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sortCode">Sort Code</Label>
                <Input 
                  type="text"
                  disabled
                  className="bg-muted"
                  value={selectedBank?.sortCode || ""}
                />
                <input type="hidden" {...bankForm.register("sortCode")} />
                {bankForm.formState.errors.sortCode && (
                  <p className="text-sm text-destructive">{bankForm.formState.errors.sortCode.message}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="submit" disabled={bankAccountMutation.isPending}>
                  {bankAccountMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Mobile Money Dialog */}
        <Dialog open={isMobileDialogOpen} onOpenChange={setIsMobileDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingMobileAccount ? 'Edit Mobile Money Account' : 'Add Mobile Money Account'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={mobileForm.handleSubmit(onMobileSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="network">Network</Label>
                <Select
                    onValueChange={(value) => mobileForm.setValue("network", value)}
                    defaultValue={mobileForm.getValues("network")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Airtel">Airtel</SelectItem>
                    <SelectItem value="MTN">MTN</SelectItem>
                    <SelectItem value="Zamtel">Zamtel</SelectItem>
                  </SelectContent>
                </Select>
                {mobileForm.formState.errors.network && (
                    <p className="text-sm text-destructive">{mobileForm.formState.errors.network.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input {...mobileForm.register("accountNumber")} />
                {mobileForm.formState.errors.accountNumber && (
                    <p className="text-sm text-destructive">{mobileForm.formState.errors.accountNumber.message}</p>
                )}
              </div>
              <DialogFooter>
                <Button type="submit" disabled={mobileAccountMutation.isPending}>
                  {mobileAccountMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </>
  );
}

export default function Accounts() {
  return (
      <QueryClientProvider client={queryClient}>
        <AccountsContent />
      </QueryClientProvider>
  );
}

