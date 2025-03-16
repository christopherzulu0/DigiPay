"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { Loader2, User as UserIcon } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { useDebounce } from "@/hooks/use-debounce"

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

const roles = [
  { value: "GROUP_MEMBER", label: "Group Member" },
  { value: "CONTRIBUTION_ADMIN", label: "Contribution Admin" },
  { value: "LOAN_ADMIN", label: "Loan Admin" },
  { value: "GROUP_ADMIN", label: "Group Admin" },
  { value: "KYC_ADMIN", label: "KYC Admin" },
]

export function CreateInviteDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null)
  const [role, setRole] = React.useState("")
  const [searchTerm, setSearchTerm] = React.useState("")
  const debouncedSearch = useDebounce(searchTerm, 300)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Query to search users
  const {
    data: users = [],
    isLoading,
    error,
  } = useQuery<User[]>({
    queryKey: ["searchUsers", debouncedSearch],
    queryFn: async () => {
      if (!debouncedSearch || debouncedSearch.length < 2) return []
      
      console.log('Searching for:', debouncedSearch) // Debug log
      
      const response = await fetch(
        `/api/cooperative/users/search?q=${encodeURIComponent(debouncedSearch)}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
          },
        }
      )
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Search error:', errorData) // Debug log
        throw new Error(errorData.error || "Failed to fetch users")
      }
      const data = await response.json()
      console.log('Search results:', data) // Debug log
      return data
    },
    enabled: debouncedSearch.length >= 2,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  const addMemberMutation = useMutation({
    mutationFn: async (data: { userId: number; role: string }) => {
      const response = await fetch("/api/cooperative/members", {
        method: "POST",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to add member")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] })
      toast({
        title: "Success",
        description: "Member added successfully",
      })
      setOpen(false)
      setSelectedUser(null)
      setRole("")
      setSearchTerm("")
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to add member",
      })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUser || !role) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a user and role",
      })
      return
    }
    addMemberMutation.mutate({ userId: selectedUser.id, role })
  }

  const handleOpenChange = (open: boolean) => {
    setOpen(open)
    if (!open) {
      setSelectedUser(null)
      setRole("")
      setSearchTerm("")
    }
  }

  const handleUserSelect = (user: User) => {
    setSelectedUser(user)
    setSearchTerm(`${user.firstName} ${user.lastName} (${user.email})`)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Member</DialogTitle>
            <DialogDescription>Add a new member to your cooperative group.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Search User</Label>
              <Command className="rounded-lg border shadow-md">
                <CommandInput
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onValueChange={(value) => {
                    setSearchTerm(value)
                    if (!value) setSelectedUser(null)
                  }}
                />
                <CommandList>
                  <CommandEmpty>
                    {debouncedSearch.length > 0 ? "No users found." : "Start typing to search users..."}
                  </CommandEmpty>
                  <CommandGroup>
                    <ScrollArea className="h-[200px]">
                      {isLoading ? (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      ) : error ? (
                        <div className="p-4 text-sm text-destructive text-center">
                          Failed to fetch users. Please try again.
                        </div>
                      ) : users.length > 0 ? (
                        users.map((user) => (
                          <CommandItem
                            key={user.id}
                            value={`${user.firstName} ${user.lastName} ${user.email}`}
                            onSelect={() => handleUserSelect(user)}
                            className="cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <UserIcon className="h-4 w-4 text-muted-foreground" />
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {user.firstName} {user.lastName}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {user.email}
                                </span>
                              </div>
                            </div>
                          </CommandItem>
                        ))
                      ) : null}
                    </ScrollArea>
                  </CommandGroup>
                </CommandList>
              </Command>
              {selectedUser && (
                <div className="mt-2 p-2 bg-muted rounded-lg">
                  <p className="text-sm font-medium">Selected User:</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedUser.firstName} {selectedUser.lastName} ({selectedUser.email})
                  </p>
                </div>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={addMemberMutation.isPending || !selectedUser || !role}>
              {addMemberMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Member"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

