"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, Check, X } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  avatar: string
  role: string
}

const existingUsers: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    avatar: "/placeholder.svg?height=40&width=40",
    role: "GROUP_ADMIN",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    avatar: "/placeholder.svg?height=40&width=40",
    role: "CONTRIBUTION_ADMIN",
  },
  {
    id: "3",
    name: "Robert Johnson",
    email: "robert@example.com",
    avatar: "/placeholder.svg?height=40&width=40",
    role: "LOAN_ADMIN",
  },
  {
    id: "4",
    name: "Sarah Williams",
    email: "sarah@example.com",
    avatar: "/placeholder.svg?height=40&width=40",
    role: "GROUP_MEMBER",
  },
  {
    id: "5",
    name: "Michael Brown",
    email: "michael@example.com",
    avatar: "/placeholder.svg?height=40&width=40",
    role: "GROUP_MEMBER",
  },
]

export function AdminForm() {
  const [adminType, setAdminType] = useState("existing")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedRole, setSelectedRole] = useState("group_admin")

  const filteredUsers = existingUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <RadioGroup value={adminType} onValueChange={setAdminType} className="flex flex-col space-y-1">
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="existing" id="existing" />
          <Label htmlFor="existing">Select existing user</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="new" id="new" />
          <Label htmlFor="new">Create new admin</Label>
        </div>
      </RadioGroup>

      {adminType === "existing" ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Search and select a user</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email"
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {searchQuery && (
              <Card className="mt-2 max-h-[200px] overflow-y-auto">
                <CardContent className="p-2">
                  {filteredUsers.length > 0 ? (
                    <div className="space-y-2">
                      {filteredUsers.map((user) => (
                        <div
                          key={user.id}
                          className={`flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted ${selectedUser?.id === user.id ? "bg-muted" : ""}`}
                          onClick={() => setSelectedUser(user)}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.avatar} alt={user.name} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{user.name}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                          {selectedUser?.id === user.id && <Check className="h-4 w-4 text-primary" />}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground py-2">No users found</p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={selectedUser.avatar} alt={selectedUser.name} />
                    <AvatarFallback>{selectedUser.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{selectedUser.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedUser(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-role">Admin Role</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger id="admin-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="group_admin">Group Admin</SelectItem>
                    <SelectItem value="contribution_admin">Contribution Admin</SelectItem>
                    <SelectItem value="loan_admin">Loan Admin</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {selectedRole === "group_admin" && "Full access to manage the group, members, and settings"}
                  {selectedRole === "contribution_admin" && "Can manage contributions and related settings"}
                  {selectedRole === "loan_admin" && "Can manage loans, applications, and disbursements"}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first-name">First Name</Label>
              <Input id="first-name" placeholder="Enter first name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last-name">Last Name</Label>
              <Input id="last-name" placeholder="Enter last name" required />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="Enter email address" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="Enter phone number" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nrc">NRC/Passport Number</Label>
            <Input id="nrc" placeholder="Enter NRC or passport number" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-admin-role">Admin Role</Label>
            <Select defaultValue="group_admin">
              <SelectTrigger id="new-admin-role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="group_admin">Group Admin</SelectItem>
                <SelectItem value="contribution_admin">Contribution Admin</SelectItem>
                <SelectItem value="loan_admin">Loan Admin</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Group Admin has full access to manage the group, members, and settings
            </p>
          </div>

          <div className="space-y-2">
            <Label>Profile Picture (Optional)</Label>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback>New</AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm">
                Upload Image
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Temporary Password</Label>
            <Input id="password" type="password" placeholder="Enter temporary password" />
            <p className="text-xs text-muted-foreground">
              The admin will be prompted to change this password on first login
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

