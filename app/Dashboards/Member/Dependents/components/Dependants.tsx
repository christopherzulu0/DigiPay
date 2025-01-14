'use client'

import React, { useState } from 'react'
import { useUser } from "@clerk/nextjs"
import { QueryClientProvider, useQuery, useMutation, useQueryClient, QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Plus, Edit, Trash2, Search, CalendarIcon } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import { useUploadThing } from "@/lib/uploadthing"

interface Dependent {
  id?: number;
  firstName: string;
  lastName: string;
  dependentMemberId?: string;
  nrcPassportBirthRecordNumber: string;
  nrcPassportBirthRecordImage?: string;
  relationship: string;
  residentialAddress: string;
  gender: string;
  dob: Date | null;
  primaryContact?: string;
  email?: string;
  userId?: number;
}

const queryClient = new QueryClient()

function DependentsContent() {
  const [isAddingDependent, setIsAddingDependent] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [newDependent, setNewDependent] = useState<Dependent>({
    firstName: '',
    lastName: '',
    relationship: '',
    nrcPassportBirthRecordNumber: '',
    residentialAddress: '',
    gender: '',
    dob: null,
    primaryContact: '',
    email: '',
    nrcPassportBirthRecordImage: ''
  })
  const [editingDependent, setEditingDependent] = useState<Dependent | null>(null)

  const { user } = useUser()
  const userEmail = user?.emailAddresses[0]?.emailAddress
  const queryClient = useQueryClient()

  // Query for fetching dependents
  const { data: dependents, isLoading } = useQuery({
    queryKey: ['dependents', userEmail],
    queryFn: () => fetchDependents(userEmail!),
    enabled: !!userEmail
  })

  // Upload hooks
  const { startUpload, isUploading } = useUploadThing("dependentDocument", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        setNewDependent(prev => ({
          ...prev,
          nrcPassportBirthRecordImage: res[0].url
        }))
        toast({
          title: "Success",
          description: "File uploaded successfully",
        })
      }
    },
    onUploadError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload file",
        variant: "destructive",
      })
    },
  })

  // Add dependent mutation
  const addDependentMutation = useMutation({
    mutationFn: (newDependent: Omit<Dependent, 'id' | 'userId' | 'dependentMemberId'>) =>
        axios.post('/api/dependants', newDependent),
    onSuccess: () => {
      queryClient.invalidateQueries(['dependents', userEmail])
      setIsAddingDependent(false)
      setNewDependent({
        firstName: '',
        lastName: '',
        relationship: '',
        nrcPassportBirthRecordNumber: '',
        nrcPassportBirthRecordImage: '',
        residentialAddress: '',
        gender: '',
        dob: null,
        primaryContact: '',
        email: '',
      })
      toast({
        title: "Success",
        description: "Dependent added successfully",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add dependent",
        variant: "destructive",
      })
    },
  })

  // Edit dependent mutation
  const editDependentMutation = useMutation({
    mutationFn: (dependent: Dependent) =>
        axios.put(`/api/dependants/${dependent.id}`, dependent),
    onSuccess: () => {
      queryClient.invalidateQueries(['dependents', userEmail])
      toast({
        title: "Success",
        description: "Dependent updated successfully",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update dependent",
        variant: "destructive",
      })
    },
  })

  // Delete dependent mutation
  const deleteDependentMutation = useMutation({
    mutationFn: (id: number) =>
        axios.delete(`/api/dependants/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['dependents', userEmail])
      toast({
        title: "Success",
        description: "Dependent removed successfully",
      })
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove dependent",
        variant: "destructive",
      })
    },
  })

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to upload files",
        variant: "destructive",
      })
      return
    }

    try {
      await startUpload([file])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      })
    }
  }

  const handleEditDependent = (dependent: Dependent) => {
    editDependentMutation.mutate(dependent)
  }

  const handleRemoveDependent = (id: number) => {
    deleteDependentMutation.mutate(id)
  }

  const filteredDependents = dependents?.filter(dependent =>
      `${dependent.firstName} ${dependent.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  // Edit dialog content
  const renderEditDialog = (dependent: Dependent) => (
      <Dialog open={!!editingDependent} onOpenChange={(open) => !open && setEditingDependent(null)}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" onClick={() => setEditingDependent({...dependent})}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Dependent</DialogTitle>
            <DialogDescription>
              Make changes to your dependent's information here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="personal">Personal Info</TabsTrigger>
              <TabsTrigger value="contact">Contact & ID</TabsTrigger>
            </TabsList>
            <TabsContent value="personal">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-firstName" className="text-right">
                    First Name
                  </Label>
                  <Input
                      id="edit-firstName"
                      value={editingDependent?.firstName || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, firstName: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-lastName" className="text-right">
                    Last Name
                  </Label>
                  <Input
                      id="edit-lastName"
                      value={editingDependent?.lastName || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, lastName: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-relationship" className="text-right">
                    Relationship
                  </Label>
                  <Select
                      value={editingDependent?.relationship || ''}
                      onValueChange={(value) => setEditingDependent(prev => prev ? {...prev, relationship: value} : null)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Spouse">Spouse</SelectItem>
                      <SelectItem value="Child">Child</SelectItem>
                      <SelectItem value="Parent">Parent</SelectItem>
                      <SelectItem value="Sibling">Sibling</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-gender" className="text-right">
                    Gender
                  </Label>
                  <Select
                      value={editingDependent?.gender || ''}
                      onValueChange={(value) => setEditingDependent(prev => prev ? {...prev, gender: value} : null)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-dob" className="text-right">
                    Date of Birth
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                          variant={"outline"}
                          className={cn(
                              "col-span-3 justify-start text-left font-normal",
                              !editingDependent?.dob && "text-muted-foreground"
                          )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editingDependent?.dob ? format(new Date(editingDependent.dob), "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                          mode="single"
                          selected={editingDependent?.dob ? new Date(editingDependent.dob) : undefined}
                          onSelect={(date) => {
                            if (date && editingDependent) {
                              setEditingDependent({...editingDependent, dob: date})
                            }
                          }}
                          disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                          }
                          initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="contact">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-nrcPassportBirthRecordNumber" className="text-right">
                    ID Number
                  </Label>
                  <Input
                      id="edit-nrcPassportBirthRecordNumber"
                      value={editingDependent?.nrcPassportBirthRecordNumber || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, nrcPassportBirthRecordNumber: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-residentialAddress" className="text-right">
                    Address
                  </Label>
                  <Input
                      id="edit-residentialAddress"
                      value={editingDependent?.residentialAddress || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, residentialAddress: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-primaryContact" className="text-right">
                    Contact
                  </Label>
                  <Input
                      id="edit-primaryContact"
                      value={editingDependent?.primaryContact || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, primaryContact: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-email" className="text-right">
                    Email
                  </Label>
                  <Input
                      id="edit-email"
                      type="email"
                      value={editingDependent?.email || ''}
                      onChange={(e) => setEditingDependent(prev => prev ? {...prev, email: e.target.value} : null)}
                      className="col-span-3"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button
                type="submit"
                onClick={() => {
                  if (editingDependent) {
                    editDependentMutation.mutate(editingDependent)
                    setEditingDependent(null)
                  }
                }}
                disabled={editDependentMutation.isPending}
            >
              {editDependentMutation.isPending ? 'Saving...' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 sm:mb-0">Dependents</h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full sm:w-auto">
            <Input
                placeholder="Search dependents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64"
            />
            <Dialog open={isAddingDependent} onOpenChange={setIsAddingDependent}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto mt-2 sm:mt-0">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Dependent
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Dependent</DialogTitle>
                  <DialogDescription>
                    Enter the details of your new dependent here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="personal" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="personal">Personal Info</TabsTrigger>
                    <TabsTrigger value="contact">Contact & ID</TabsTrigger>
                  </TabsList>
                  <TabsContent value="personal">
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="firstName" className="text-right">
                          First Name
                        </Label>
                        <Input
                            id="firstName"
                            value={newDependent.firstName}
                            onChange={(e) => setNewDependent({...newDependent, firstName: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="lastName" className="text-right">
                          Last Name
                        </Label>
                        <Input
                            id="lastName"
                            value={newDependent.lastName}
                            onChange={(e) => setNewDependent({...newDependent, lastName: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="relationship" className="text-right">
                          Relationship
                        </Label>
                        <Select
                            value={newDependent.relationship}
                            onValueChange={(value) => setNewDependent({...newDependent, relationship: value})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Spouse">Spouse</SelectItem>
                            <SelectItem value="Child">Child</SelectItem>
                            <SelectItem value="Parent">Parent</SelectItem>
                            <SelectItem value="Sibling">Sibling</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="gender" className="text-right">
                          Gender
                        </Label>
                        <Select
                            value={newDependent.gender}
                            onValueChange={(value) => setNewDependent({...newDependent, gender: value})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="dob" className="text-right">
                          Date of Birth
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                                id="dob"
                                variant={"outline"}
                                className={cn(
                                    "col-span-3 justify-start text-left font-normal",
                                    !newDependent.dob && "text-muted-foreground"
                                )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {newDependent.dob ? format(newDependent.dob, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={newDependent.dob || undefined}
                                onSelect={(date) => {
                                  if (date) {
                                    setNewDependent({...newDependent, dob: date})
                                  }
                                }}
                                disabled={(date) =>
                                    date > new Date() || date < new Date("1900-01-01")
                                }
                                initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nrcPassportBirthRecordImage" className="text-right">
                          ID Image
                        </Label>
                        <div className="col-span-3">
                          <Input
                              id="nrcPassportBirthRecordImage"
                              type="file"
                              onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) handleFileUpload(file)
                              }}
                              disabled={isUploading}
                          />
                          {isUploading && <p>Uploading...</p>}
                          {newDependent.nrcPassportBirthRecordImage && (
                              <p className="mt-2">File uploaded successfully</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  <TabsContent value="contact">
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="nrcPassportBirthRecordNumber" className="text-right">
                          ID Number
                        </Label>
                        <Input
                            id="nrcPassportBirthRecordNumber"
                            value={newDependent.nrcPassportBirthRecordNumber}
                            onChange={(e) => setNewDependent({...newDependent, nrcPassportBirthRecordNumber: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="residentialAddress" className="text-right">
                          Address
                        </Label>
                        <Input
                            id="residentialAddress"
                            value={newDependent.residentialAddress}
                            onChange={(e) => setNewDependent({...newDependent, residentialAddress: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="primaryContact" className="text-right">
                          Contact
                        </Label>
                        <Input
                            id="primaryContact"
                            value={newDependent.primaryContact}
                            onChange={(e) => setNewDependent({...newDependent, primaryContact: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">
                          Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={newDependent.email}
                            onChange={(e) => setNewDependent({...newDependent, email: e.target.value})}
                            className="col-span-3"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                <DialogFooter>
                  <Button
                      type="submit"
                      onClick={() => {
                        if (newDependent.firstName && newDependent.lastName && newDependent.relationship) {
                          addDependentMutation.mutate(newDependent)
                        }
                      }}
                      disabled={addDependentMutation.isPending || !newDependent.firstName || !newDependent.lastName || !newDependent.relationship}
                  >
                    {addDependentMutation.isPending ? 'Saving...' : 'Save changes'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Your Dependents</CardTitle>
            <CardDescription>Manage your registered dependents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Name</TableHead>
                    <TableHead className="w-[150px]">Relationship</TableHead>
                    <TableHead className="w-[100px]">Gender</TableHead>
                    <TableHead className="w-[150px]">Date of Birth</TableHead>
                    <TableHead className="w-[150px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDependents.map((dependent) => (
                      <TableRow key={dependent.id}>
                        <TableCell className="font-medium">{`${dependent.firstName} ${dependent.lastName}`}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{dependent.relationship}</Badge>
                        </TableCell>
                        <TableCell>{dependent.gender}</TableCell>
                        <TableCell>{dependent.dob ? format(new Date(dependent.dob), "PPP") : 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                            {renderEditDialog(dependent)}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="w-full sm:w-auto">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Remove
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your
                                    dependent's data from our servers.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => dependent.id && handleRemoveDependent(dependent.id)}>
                                    Continue
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
  )
}

// Helper function to fetch dependents
const fetchDependents = async (email: string): Promise<Dependent[]> => {
  if (!email) throw new Error('Email is required')
  const { data } = await axios.get(`/api/dependants`)
  return data
}

export default function Dependents() {
  return (
      <QueryClientProvider client={queryClient}>
        <DependentsContent />
      </QueryClientProvider>
  )
}

