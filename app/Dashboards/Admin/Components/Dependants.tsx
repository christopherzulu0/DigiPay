'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Plus, Edit, Trash2, Search, ChevronDown, ChevronUp, Loader2, Download, Upload, Users, UserPlus, UserMinus, BarChart2, Filter, Settings, Clock, Eye } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

type User = {
  id: number
  name: string
}

type Dependent = {
  id: number
  userId: number
  firstName: string
  lastName: string
  relationship: string
  nrcPassportBirthRecordNumber: string
  residentialAddress: string
  gender: string
  dob: string
  primaryContact: string
  email: string
  profileCompleteness: number
}

type AuditLogEntry = {
  id: number
  dependentId: number
  action: 'create' | 'update' | 'delete'
  timestamp: string
  details: string
}

type ColumnVisibility = {
  [key: string]: boolean
}

export default function Dependents() {
  const getAge = (dob: string): number => {
    const today = new Date()
    const birthDate = new Date(dob)
    let age = today.getFullYear() - birthDate.getFullYear()
    const m = today.getMonth() - birthDate.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [dependents, setDependents] = useState<Dependent[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingDependent, setEditingDependent] = useState<Dependent | null>(null)
  const [selectedDependents, setSelectedDependents] = useState<number[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [advancedFilters, setAdvancedFilters] = useState<{
    ageRange: [number, number]
    gender: string
    relationship: string
  }>({
    ageRange: [0, 100],
    gender: '',
    relationship: '',
  })
  const [sortColumn, setSortColumn] = useState<keyof Dependent>('lastName')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDependent, setSelectedDependent] = useState<Dependent | null>(null)
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([])
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibility>({
    name: true,
    relationship: true,
    nrcPassportBirthRecordNumber: true,
    gender: true,
    dob: true,
    profileCompleteness: true,
  })
  const { toast } = useToast()

  const itemsPerPage = 10

  useEffect(() => {
    // Simulating API call to fetch users and dependents
    setTimeout(() => {
      const mockUsers: User[] = [
        { id: 1, name: 'John Doe' },
        { id: 2, name: 'Jane Smith' },
      ]
      setUsers(mockUsers)
      setSelectedUserId(mockUsers[0].id)

      const mockDependents: Dependent[] = [
        { id: 1, userId: 1, firstName: 'Alice', lastName: 'Doe', relationship: 'Daughter', nrcPassportBirthRecordNumber: '123456', residentialAddress: '123 Main St', gender: 'Female', dob: '2010-05-15', primaryContact: '555-1234', email: 'alice@example.com', profileCompleteness: 90 },
        { id: 2, userId: 1, firstName: 'Bob', lastName: 'Doe', relationship: 'Son', nrcPassportBirthRecordNumber: '789012', residentialAddress: '123 Main St', gender: 'Male', dob: '2012-08-22', primaryContact: '555-5678', email: 'bob@example.com', profileCompleteness: 75 },
        { id: 3, userId: 2, firstName: 'Charlie', lastName: 'Smith', relationship: 'Son', nrcPassportBirthRecordNumber: '345678', residentialAddress: '456 Elm St', gender: 'Male', dob: '2011-03-10', primaryContact: '555-9012', email: 'charlie@example.com', profileCompleteness: 85 },
      ]
      setDependents(mockDependents)
      setIsLoading(false)
    }, 1000)
  }, [])

  const handleAddDependent = (newDependent: Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>) => {
    setIsLoading(true)
    // Simulating API call to add dependent
    setTimeout(() => {
      const newId = Math.max(...dependents.map(d => d.id)) + 1
      const addedDependent = { ...newDependent, id: newId, userId: selectedUserId!, profileCompleteness: calculateProfileCompleteness(newDependent) }
      setDependents([...dependents, addedDependent])
      setIsAddDialogOpen(false)
      setIsLoading(false)
      toast({ title: "Success", description: "Dependent added successfully" })
      addAuditLogEntry(newId, 'create', 'Dependent created')
    }, 1000)
  }

  const handleEditDependent = (updatedDependent: Dependent) => {
    setIsLoading(true)
    // Simulating API call to update dependent
    setTimeout(() => {
      const updatedDependents = dependents.map(d => 
        d.id === updatedDependent.id 
          ? { ...updatedDependent, profileCompleteness: calculateProfileCompleteness(updatedDependent) }
          : d
      )
      setDependents(updatedDependents)
      setEditingDependent(null)
      setIsLoading(false)
      toast({ title: "Success", description: "Dependent updated successfully" })
      addAuditLogEntry(updatedDependent.id, 'update', 'Dependent information updated')
    }, 1000)
  }

  const handleDeleteDependents = () => {
    setIsLoading(true)
    // Simulating API call to delete dependents
    setTimeout(() => {
      setDependents(dependents.filter(d => !selectedDependents.includes(d.id)))
      setSelectedDependents([])
      setIsLoading(false)
      toast({ title: "Success", description: `${selectedDependents.length} dependent(s) deleted successfully` })
      selectedDependents.forEach(id => addAuditLogEntry(id, 'delete', 'Dependent deleted'))
    }, 1000)
  }

  const handleBatchEdit = (updates: Partial<Dependent>) => {
    setIsLoading(true)
    // Simulating API call to batch edit dependents
    setTimeout(() => {
      const updatedDependents = dependents.map(d => 
        selectedDependents.includes(d.id) 
          ? { ...d, ...updates, profileCompleteness: calculateProfileCompleteness({ ...d, ...updates }) }
          : d
      )
      setDependents(updatedDependents)
      setSelectedDependents([])
      setIsLoading(false)
      toast({ title: "Success", description: `${selectedDependents.length} dependent(s) updated successfully` })
      selectedDependents.forEach(id => addAuditLogEntry(id, 'update', 'Batch edit applied'))
    }, 1000)
  }

  const handleImportCSV = (file: File) => {
    setIsLoading(true)
    // Simulating CSV import and processing
    setTimeout(() => {
      // In a real application, you would parse the CSV file here
      const mockImportedDependents: Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>[] = [
        { firstName: 'Eva', lastName: 'Johnson', relationship: 'Niece', nrcPassportBirthRecordNumber: '567890', residentialAddress: '789 Oak St', gender: 'Female', dob: '2015-11-30', primaryContact: '555-3456', email: 'eva@example.com' },
        { firstName: 'Frank', lastName: 'Williams', relationship: 'Nephew', nrcPassportBirthRecordNumber: '678901', residentialAddress: '012 Pine St', gender: 'Male', dob: '2014-07-18', primaryContact: '555-7890', email: 'frank@example.com' },
      ]

      const newDependents = mockImportedDependents.map((d, index) => ({
        ...d,
        id: Math.max(...dependents.map(d => d.id)) + index + 1,
        userId: selectedUserId!,
        profileCompleteness: calculateProfileCompleteness(d),
      }))

      setDependents([...dependents, ...newDependents])
      setIsLoading(false)
      toast({ title: "Success", description: `${newDependents.length} dependent(s) imported successfully` })
      newDependents.forEach(d => addAuditLogEntry(d.id, 'create', 'Dependent imported from CSV'))
    }, 1500)
  }

  const addAuditLogEntry = (dependentId: number, action: 'create' | 'update' | 'delete', details: string) => {
    const newEntry: AuditLogEntry = {
      id: Date.now(),
      dependentId,
      action,
      timestamp: new Date().toISOString(),
      details,
    }
    setAuditLog(prevLog => [newEntry, ...prevLog])
  }

  const calculateProfileCompleteness = (dependent: Partial<Dependent>): number => {
    const fields = ['firstName', 'lastName', 'relationship', 'nrcPassportBirthRecordNumber', 'residentialAddress', 'gender', 'dob', 'primaryContact', 'email']
    const filledFields = fields.filter(field => dependent[field as keyof Dependent])
    return Math.round((filledFields.length / fields.length) * 100)
  }

  const filteredDependents = useMemo(() => {
    return dependents.filter(d => 
      d.userId === selectedUserId &&
      (`${d.firstName} ${d.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.nrcPassportBirthRecordNumber.includes(searchTerm)) &&
      (advancedFilters.gender === '' || d.gender === advancedFilters.gender) &&
      (advancedFilters.relationship === '' || d.relationship === advancedFilters.relationship) &&
      (getAge(d.dob) >= advancedFilters.ageRange[0] && getAge(d.dob) <= advancedFilters.ageRange[1])
    )
  }, [dependents, selectedUserId, searchTerm, advancedFilters])

  const sortedDependents = useMemo(() => {
    return [...filteredDependents].sort((a, b) => {
      if (a[sortColumn] < b[sortColumn]) return sortDirection === 'asc' ? -1 : 1
      if (a[sortColumn] > b[sortColumn]) return sortDirection === 'asc' ? 1 : -1
      return 0
    })
  }, [filteredDependents, sortColumn, sortDirection])

  const paginatedDependents = sortedDependents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const totalPages = Math.ceil(sortedDependents.length / itemsPerPage)

  const handleSort = (column: keyof Dependent) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const handleExportCSV = () => {
    const headers = ['First Name', 'Last Name', 'Relationship', 'NRC/Passport/Birth Record', 'Gender', 'Date of Birth', 'Primary Contact', 'Email', 'Profile Completeness']
    const csvContent = [
      headers.join(','),
      ...filteredDependents.map(d => 
        [d.firstName, d.lastName, d.relationship, d.nrcPassportBirthRecordNumber, d.gender, d.dob, d.primaryContact, d.email, d.profileCompleteness].join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', 'dependents.csv')
      link.style.visibility =   'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const dependentStats = useMemo(() => {
    const totalDependents = filteredDependents.length
    const averageAge = totalDependents > 0
      ? Math.round(filteredDependents.reduce((sum, d) => sum + getAge(d.dob), 0) / totalDependents)
      : 0
    const maleCount = filteredDependents.filter(d => d.gender === 'Male').length
    const femaleCount = filteredDependents.filter(d => d.gender === 'Female').length
    const averageCompleteness = totalDependents > 0
      ? Math.round(filteredDependents.reduce((sum, d) => sum + d.profileCompleteness, 0) / totalDependents)
      : 0

    return { totalDependents, averageAge, maleCount, femaleCount, averageCompleteness }
  }, [filteredDependents])

  const relationshipData = useMemo(() => {
    const relationshipCounts = filteredDependents.reduce((acc, d) => {
      acc[d.relationship] = (acc[d.relationship] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return Object.entries(relationshipCounts).map(([name, value]) => ({ name, value }))
  }, [filteredDependents])

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'f':
            e.preventDefault()
            document.getElementById('search-input')?.focus()
            break
          case 'n':
            e.preventDefault()
            setIsAddDialogOpen(true)
            break
          case 'd':
            e.preventDefault()
            if (selectedDependents.length > 0) {
              handleDeleteDependents()
            }
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [selectedDependents])

  return (

    <>
    <TabsContent value="dependants" className="space-y-4">
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Advanced Dependents Management</h2>
        <Select value={selectedUserId?.toString()} onValueChange={(value) => setSelectedUserId(Number(value))}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select a user" />
          </SelectTrigger>
          <SelectContent>
            {users.map(user => (
              <SelectItem key={user.id} value={user.id.toString()}>{user.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Dependents</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dependentStats.totalDependents}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Age</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dependentStats.averageAge}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gender Ratio (M:F)</CardTitle>
            <UserMinus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{`${dependentStats.maleCount}:${dependentStats.femaleCount}`}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="table" className="w-full">
        <TabsList>
          <TabsTrigger value="table">Table View</TabsTrigger>
          <TabsTrigger value="chart">Chart View</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>
        <TabsContent value="table" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="mr-2 h-4 w-4" /> Add Dependent</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Dependent</DialogTitle>
                  </DialogHeader>
                  <DependentForm onSubmit={handleAddDependent} />
                </DialogContent>
              </Dialog>
              <Button variant="outline" onClick={handleExportCSV}>
                <Download className="mr-2 h-4 w-4" /> Export CSV
              </Button>
              <label htmlFor="import-csv" className="cursor-pointer">
                <Button variant="outline" as="span">
                  <Upload className="mr-2 h-4 w-4" /> Import CSV
                </Button>
              </label>
              <input
                id="import-csv"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleImportCSV(file)
                  }
                }}
              />
              <Button variant="destructive" onClick={handleDeleteDependents} disabled={selectedDependents.length === 0}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete Selected
              </Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline"><Settings className="mr-2 h-4 w-4" /> Columns</Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium leading-none">Toggle Columns</h4>
                    <div className="space-y-2">
                      {Object.entries(columnVisibility).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`column-${key}`}
                            checked={value}
                            onCheckedChange={(checked) => 
                              setColumnVisibility(prev => ({ ...prev, [key]: checked === true }))
                            }
                          />
                          <label htmlFor={`column-${key}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-gray-400" />
              <Input
                id="search-input"
                className="w-64"
                placeholder="Search by name or ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filters</Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium leading-none">Advanced Filters</h4>
                    <div className="space-y-2">
                      <Label>Age Range</Label>
                      <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={advancedFilters.ageRange}
                        onValueChange={(value) => setAdvancedFilters(prev => ({ ...prev, ageRange: value as [number, number] }))}
                      />
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>{advancedFilters.ageRange[0]}</span>
                        <span>{advancedFilters.ageRange[1]}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <Select
                        value={advancedFilters.gender}
                        onValueChange={(value) => setAdvancedFilters(prev => ({ ...prev, gender: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All</SelectItem>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Relationship</Label>
                      <Select
                        value={advancedFilters.relationship}
                        onValueChange={(value) => setAdvancedFilters(prev => ({ ...prev, relationship: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Relationship" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">All</SelectItem>
                          <SelectItem value="Son">Son</SelectItem>
                          <SelectItem value="Daughter">Daughter</SelectItem>
                          <SelectItem value="Spouse">Spouse</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Card>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={selectedDependents.length === paginatedDependents.length}
                          onCheckedChange={(checked) => {
                            setSelectedDependents(checked ? paginatedDependents.map(d => d.id) : [])
                          }}
                        />
                      </TableHead>
                      {columnVisibility.name && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort('lastName')}>
                          Name {sortColumn === 'lastName' && (sortDirection === 'asc' ? <ChevronUp className="inline" /> : <ChevronDown className="inline" />)}
                        </TableHead>
                      )}
                      {columnVisibility.relationship && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort('relationship')}>
                          Relationship {sortColumn === 'relationship' && (sortDirection === 'asc' ? <ChevronUp className="inline" /> : <ChevronDown className="inline" />)}
                        </TableHead>
                      )}
                      {columnVisibility.nrcPassportBirthRecordNumber && (
                        <TableHead>NRC/Passport/Birth Record</TableHead>
                      )}
                      {columnVisibility.gender && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort('gender')}>
                          Gender {sortColumn === 'gender' && (sortDirection === 'asc' ? <ChevronUp className="inline" /> : <ChevronDown className="inline" />)}
                        </TableHead>
                      )}
                      {columnVisibility.dob && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort('dob')}>
                          Date of Birth {sortColumn === 'dob' && (sortDirection === 'asc' ? <ChevronUp className="inline" /> : <ChevronDown className="inline" />)}
                        </TableHead>
                      )}
                      {columnVisibility.profileCompleteness && (
                        <TableHead className="cursor-pointer" onClick={() => handleSort('profileCompleteness')}>
                          Profile Completeness {sortColumn === 'profileCompleteness' && (sortDirection === 'asc' ? <ChevronUp className="inline" /> : <ChevronDown className="inline" />)}
                        </TableHead>
                      )}
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedDependents.map(dependent => (
                      <TableRow key={dependent.id} className="cursor-pointer hover:bg-gray-100" onClick={() => setSelectedDependent(dependent)}>
                        <TableCell>
                          <Checkbox
                            checked={selectedDependents.includes(dependent.id)}
                            onCheckedChange={(checked) => {
                              setSelectedDependents(
                                checked
                                  ? [...selectedDependents, dependent.id]
                                  : selectedDependents.filter(id => id !== dependent.id)
                              )
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </TableCell>
                        {columnVisibility.name && (
                          <TableCell>{`${dependent.firstName} ${dependent.lastName}`}</TableCell>
                        )}
                        {columnVisibility.relationship && (
                          <TableCell>{dependent.relationship}</TableCell>
                        )}
                        {columnVisibility.nrcPassportBirthRecordNumber && (
                          <TableCell>{dependent.nrcPassportBirthRecordNumber}</TableCell>
                        )}
                        {columnVisibility.gender && (
                          <TableCell>{dependent.gender}</TableCell>
                        )}
                        {columnVisibility.dob && (
                          <TableCell>{new Date(dependent.dob).toLocaleDateString()}</TableCell>
                        )}
                        {columnVisibility.profileCompleteness && (
                          <TableCell>
                            <Progress value={dependent.profileCompleteness} className="w-[60px]" />
                          </TableCell>
                        )}
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setEditingDependent(dependent); }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedDependent(dependent); }}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Showing {paginatedDependents.length} of {sortedDependents.length} dependents
            </div>
            <div className="flex justify-center items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="chart">
          <Card>
            <CardHeader>
              <CardTitle>Dependents by Relationship</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <ChartContainer>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={relationshipData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Bar dataKey="value" fill="#8884d8">
                      <ChartTooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <ChartTooltipContent>
                                <p className="font-medium">{payload[0].payload.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Count: {payload[0].value}
                                </p>
                              </ChartTooltipContent>
                            )
                          }
                          return null
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Dependent ID</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLog.map(entry => (
                    <TableRow key={entry.id}>
                      <TableCell>{new Date(entry.timestamp).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={entry.action === 'create' ? 'default' : entry.action === 'update' ? 'secondary' : 'destructive'}>
                          {entry.action}
                        </Badge>
                      </TableCell>
                      <TableCell>{entry.dependentId}</TableCell>
                      <TableCell>{entry.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {editingDependent && (
        <Dialog open={!!editingDependent} onOpenChange={() => setEditingDependent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Dependent</DialogTitle>
            </DialogHeader>
            <DependentForm dependent={editingDependent} onSubmit={handleEditDependent} />
          </DialogContent>
        </Dialog>
      )}

      {selectedDependent && (
        <Dialog open={!!selectedDependent} onOpenChange={() => setSelectedDependent(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Dependent Details</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <DetailItem label="First Name" value={selectedDependent.firstName} />
              <DetailItem label="Last Name" value={selectedDependent.lastName} />
              <DetailItem label="Relationship" value={selectedDependent.relationship} />
              <DetailItem label="NRC/Passport/Birth Record" value={selectedDependent.nrcPassportBirthRecordNumber} />
              <DetailItem label="Residential Address" value={selectedDependent.residentialAddress} />
              <DetailItem label="Gender" value={selectedDependent.gender} />
              <DetailItem label="Date of Birth" value={new Date(selectedDependent.dob).toLocaleDateString()} />
              <DetailItem label="Primary Contact" value={selectedDependent.primaryContact} />
              <DetailItem label="Email" value={selectedDependent.email} />
              <DetailItem label="Profile Completeness" value={`${selectedDependent.profileCompleteness}%`} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </TabsContent>
    </>
   
  )
}

type DependentFormProps = {
  dependent?: Dependent
  onSubmit: (dependent: Dependent | Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>) => void
}

function DependentForm({ dependent, onSubmit }: DependentFormProps) {
  const [formData, setFormData] = useState<Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>>({
    firstName: dependent?.firstName ?? '',
    lastName: dependent?.lastName ?? '',
    relationship: dependent?.relationship ?? '',
    nrcPassportBirthRecordNumber: dependent?.nrcPassportBirthRecordNumber ?? '',
    residentialAddress: dependent?.residentialAddress ?? '',
    gender: dependent?.gender ?? '',
    dob: dependent?.dob ?? '',
    primaryContact: dependent?.primaryContact ?? '',
    email: dependent?.email ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>, string>>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    validateField(e.target.name as keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>, e.target.value)
  }

  const validateField = (field: keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>, value: string) => {
    let error = ''
    switch (field) {
      case 'firstName':
      case 'lastName':
        if (!value) error = `${field === 'firstName' ? 'First' : 'Last'} name is required`
        break
      case 'relationship':
        if (!value) error = 'Relationship is required'
        break
      case 'nrcPassportBirthRecordNumber':
        if (!value) error = 'NRC/Passport/Birth Record Number is required'
        break
      case 'gender':
        if (!value) error = 'Gender is required'
        break
      case 'dob':
        if (!value) error = 'Date of Birth is required'
        break
      case 'primaryContact':
        if (!value) error = 'Primary Contact is required'
        break
      case 'email':
        if (value && !/\S+@\S+\.\S+/.test(value)) error = 'Invalid email format'
        break
    }
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Partial<Record<keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>, string>> = {}

    Object.entries(formData).forEach(([key, value]) => {
      validateField(key as keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>, value)
      if (errors[key as keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>]) {
        newErrors[key as keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>] = errors[key as keyof Omit<Dependent, 'id' | 'userId' | 'profileCompleteness'>]
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(dependent ? { ...formData, id: dependent.id, userId: dependent.userId, profileCompleteness: dependent.profileCompleteness } : formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required />
          {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
        </div>
        <div>
          <Label htmlFor="lastName">Last Name</Label>
          <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required />
          {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
        </div>
        <div>
          <Label htmlFor="relationship">Relationship</Label>
          <Input id="relationship" name="relationship" value={formData.relationship} onChange={handleChange} required />
          {errors.relationship && <p className="text-red-500 text-sm">{errors.relationship}</p>}
        </div>
        <div>
          <Label htmlFor="nrcPassportBirthRecordNumber">NRC/Passport/Birth Record Number</Label>
          <Input id="nrcPassportBirthRecordNumber" name="nrcPassportBirthRecordNumber" value={formData.nrcPassportBirthRecordNumber} onChange={handleChange} required />
          {errors.nrcPassportBirthRecordNumber && <p className="text-red-500 text-sm">{errors.nrcPassportBirthRecordNumber}</p>}
        </div>
        <div>
          <Label htmlFor="residentialAddress">Residential Address</Label>
          <Input id="residentialAddress" name="residentialAddress" value={formData.residentialAddress} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="gender">Gender</Label>
          <Select name="gender" value={formData.gender} onValueChange={(value) => handleChange({ target: { name: 'gender', value } } as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          {errors.gender && <p className="text-red-500 text-sm">{errors.gender}</p>}
        </div>
        <div>
          <Label htmlFor="dob">Date of Birth</Label>
          <Input id="dob" name="dob" type="date" value={formData.dob} onChange={handleChange} required />
          {errors.dob && <p className="text-red-500 text-sm">{errors.dob}</p>}
        </div>
        <div>
          <Label htmlFor="primaryContact">Primary Contact</Label>
          <Input id="primaryContact" name="primaryContact" value={formData.primaryContact} onChange={handleChange} required />
          {errors.primaryContact && <p className="text-red-500 text-sm">{errors.primaryContact}</p>}
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
          {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
        </div>
      </div>
      <Button type="submit">{dependent ? 'Update' : 'Add'} Dependent</Button>
    </form>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Label className="font-medium">{label}</Label>
      <p className="text-gray-600">{value}</p>
    </div>
  )
}