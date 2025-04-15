"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

export interface AdminFormProps {
  onAdminChange: (email: string, role: string) => void
}

interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  status: string
}

export function AdminForm({ onAdminChange }: AdminFormProps) {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState("")
  const [selectedRole, setSelectedRole] = useState("GROUP_ADMIN")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/users")
        if (!response.ok) {
          throw new Error("Failed to fetch users")
        }
        const data = await response.json()
        // Only filter out users who are already admins
        const filteredUsers = data.filter((user: User) => 
          !["ADMIN", "GROUP_ADMIN", "CONTRIBUTION_ADMIN", "LOAN_ADMIN"].includes(user.role)
        )
        setUsers(filteredUsers)
      } catch (error) {
        console.error("Error fetching users:", error)
        toast.error("Failed to load users")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const handleUserChange = (email: string) => {
    setSelectedUser(email)
    onAdminChange(email, selectedRole)
  }

  const handleRoleChange = (role: string) => {
    setSelectedRole(role)
    if (selectedUser) {
      onAdminChange(selectedUser, role)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="admin">Search and select a user</Label>
        <Select value={selectedUser} onValueChange={handleUserChange}>
          <SelectTrigger id="admin">
            <SelectValue placeholder="Select a user" />
          </SelectTrigger>
          <SelectContent>
            {isLoading ? (
              <SelectItem value="loading" disabled>Loading users...</SelectItem>
            ) : users.length === 0 ? (
              <SelectItem value="none" disabled>No users found</SelectItem>
            ) : (
              users.map((user) => (
                <SelectItem key={user.id} value={user.email}>
                  {user.firstName} {user.lastName} ({user.email})
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">Admin Role</Label>
        <Select value={selectedRole} onValueChange={handleRoleChange}>
          <SelectTrigger id="role">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
            <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
            <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
} 