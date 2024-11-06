'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TabsContent } from '@/components/ui/tabs'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

const mockDependents = [
  { id: 1, firstName: "Jane", lastName: "Doe", relationship: "Spouse", gender: "Female", dob: "1992-05-15" },
  { id: 2, firstName: "Jimmy", lastName: "Doe", relationship: "Child", gender: "Male", dob: "2015-10-20" },
]

export default function Dependents() {
  const [dependents, setDependents] = useState(mockDependents)
  const [isAddingDependent, setIsAddingDependent] = useState(false)
  const [editingDependent, setEditingDependent] = useState(null)
  const [newDependent, setNewDependent] = useState({ firstName: '', lastName: '', relationship: '', gender: '', dob: '' })
  const [searchTerm, setSearchTerm] = useState('')

  const handleAddDependent = () => {
    setDependents([...dependents, { ...newDependent, id: Date.now() }])
    setNewDependent({ firstName: '', lastName: '', relationship: '', gender: '', dob: '' })
    setIsAddingDependent(false)
  }

  const handleEditDependent = (dependent) => {
    const updatedDependents = dependents.map(d => d.id === dependent.id ? dependent : d)
    setDependents(updatedDependents)
    setEditingDependent(null)
  }

  const handleRemoveDependent = (id) => {
    setDependents(dependents.filter(d => d.id !== id))
  }

  const filteredDependents = dependents.filter(dependent => 
    `${dependent.firstName} ${dependent.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <TabsContent value="dependents" className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Dependents</h2>
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search dependents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Dialog open={isAddingDependent} onOpenChange={setIsAddingDependent}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Dependent
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Dependent</DialogTitle>
                <DialogDescription>
                  Enter the details of your new dependent here. Click save when you're done.
                </DialogDescription>
              </DialogHeader>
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
                  <Input
                    id="dob"
                    type="date"
                    value={newDependent.dob}
                    onChange={(e) => setNewDependent({...newDependent, dob: e.target.value})}
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={handleAddDependent}>Save changes</Button>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Relationship</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDependents.map((dependent) => (
                <TableRow key={dependent.id}>
                  <TableCell>{`${dependent.firstName} ${dependent.lastName}`}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{dependent.relationship}</Badge>
                  </TableCell>
                  <TableCell>{dependent.gender}</TableCell>
                  <TableCell>{dependent.dob}</TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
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
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-firstName" className="text-right">
                              First Name
                            </Label>
                            <Input
                              id="edit-firstName"
                              defaultValue={dependent.firstName}
                              className="col-span-3"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-lastName" className="text-right">
                              Last Name
                            </Label>
                            <Input
                              id="edit-lastName"
                              defaultValue={dependent.lastName}
                              className="col-span-3"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="edit-relationship" className="text-right">
                              Relationship
                            </Label>
                            <Select defaultValue={dependent.relationship}>
                              <SelectTrigger className="col-span-3">
                                <SelectValue />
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
                            <Select defaultValue={dependent.gender}>
                              <SelectTrigger className="col-span-3">
                                <SelectValue />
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
                            <Input
                              id="edit-dob"
                              type="date"
                              defaultValue={dependent.dob}
                              className="col-span-3"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="submit" onClick={() => handleEditDependent(dependent)}>Save changes</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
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
                          <AlertDialogAction onClick={() => handleRemoveDependent(dependent.id)}>
                            Continue
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </TabsContent>
  )
}