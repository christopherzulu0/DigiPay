"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Ban, Download, Loader2, Mail, Shield, Trash, UserCheck, X } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface MembersBulkActionsProps {
  selectedCount: number
  onClearSelection: () => void
  selectedMembers: string[]
  selectedStatuses: { [key: string]: string }
}

export function MembersBulkActions({ 
  selectedCount, 
  onClearSelection, 
  selectedMembers = [],
  selectedStatuses = {} 
}: MembersBulkActionsProps) {
  const queryClient = useQueryClient()
  const [isLoading, setIsLoading] = useState(false)
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [messageSubject, setMessageSubject] = useState("")
  const [messageContent, setMessageContent] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const [banReason, setBanReason] = useState("")

  // Mutation for bulk approve
  const bulkApproveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedMembers || selectedMembers.length === 0) {
        throw new Error("No members selected")
      }
      const promises = selectedMembers.map(async id => {
        const response = await fetch('/api/all-users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, action: 'APPROVE' }),
        })
        if (!response.ok) {
          throw new Error(`Failed to approve member ${id}: ${response.statusText}`)
        }
        return response.json()
      })
      return Promise.all(promises)
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(`${selectedCount} members have been approved`)
      onClearSelection()
    },
    onError: (error) => {
      toast.error(`Failed to approve members: ${error.message}`)
    }
  })

  // Mutation for bulk ban
  const bulkBanMutation = useMutation({
    mutationFn: async () => {
      if (!selectedMembers || selectedMembers.length === 0) {
        throw new Error("No members selected")
      }

      const promises = selectedMembers.map(async (id) => {
        const response = await fetch('/api/all-users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            id,
            action: 'BAN'
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || `Failed to ban member ${id}`)
        }

        return response.json()
      })

      return Promise.all(promises)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(`${selectedCount} members have been banned`)
      setIsBanDialogOpen(false)
      setBanReason("")
      onClearSelection()
    },
    onError: (error) => {
      toast.error(error.message || "Failed to ban members")
    }
  })

  // Mutation for bulk unban
  const bulkUnbanMutation = useMutation({
    mutationFn: async () => {
      if (!selectedMembers || selectedMembers.length === 0) {
        throw new Error("No members selected")
      }

      const promises = selectedMembers.map(async (id) => {
        const response = await fetch('/api/users/batch/unban', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            userIds: [id]
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || `Failed to unban member ${id}`)
        }

        return response.json()
      })

      return Promise.all(promises)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(`${selectedCount} members have been unbanned`)
      onClearSelection()
    },
    onError: (error) => {
      toast.error(error.message || "Failed to unban members")
    }
  })

  // Mutation for bulk role assignment
  const bulkRoleAssignMutation = useMutation({
    mutationFn: async () => {
      const promises = selectedMembers.map(id =>
        fetch('/api/all-users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, action: 'ASSIGN_ROLE', role: selectedRole }),
        })
      )
      await Promise.all(promises)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(`Role updated for ${selectedCount} members`)
      setIsRoleDialogOpen(false)
      setSelectedRole("")
      onClearSelection()
    },
    onError: (error) => {
      toast.error(`Failed to update roles: ${error.message}`)
    }
  })

  // Mutation for bulk delete
  const bulkDeleteMutation = useMutation({
    mutationFn: async () => {
      const promises = selectedMembers.map(id =>
        fetch(`/api/all-users/${id}`, {
          method: 'DELETE',
        })
      )
      await Promise.all(promises)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] })
      toast.success(`${selectedCount} members have been deleted`)
      setIsDeleteDialogOpen(false)
      onClearSelection()
    },
    onError: (error) => {
      toast.error(`Failed to delete members: ${error.message}`)
    }
  })

  // Mutation for sending messages using Knock
  const sendMessageMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/notifications/send-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: selectedMembers,
          subject: messageSubject,
          content: messageContent,
        }),
      })
      if (!response.ok) {
        throw new Error('Failed to send messages')
      }
      return response.json()
    },
    onSuccess: () => {
      toast.success(`Message sent to ${selectedCount} members`)
      setIsMessageDialogOpen(false)
      setMessageSubject("")
      setMessageContent("")
      onClearSelection()
    },
    onError: (error) => {
      toast.error(`Failed to send messages: ${error.message}`)
    }
  })

  const handleBulkApprove = async () => {
    await bulkApproveMutation.mutateAsync()
  }

  const handleBulkBan = async () => {
    if (!banReason.trim()) {
      toast.error("Please provide a reason for banning")
      return
    }

    try {
      await bulkBanMutation.mutateAsync()
    } catch (error) {
      console.error("Ban error:", error)
    }
  }

  const handleBulkUnban = async () => {
    try {
      await bulkUnbanMutation.mutateAsync()
    } catch (error) {
      console.error("Unban error:", error)
    }
  }

  const handleBulkDelete = async () => {
    await bulkDeleteMutation.mutateAsync()
  }

  const handleBulkRoleAssign = async () => {
    if (!selectedRole) {
      toast.error("Please select a role to assign")
      return
    }
    await bulkRoleAssignMutation.mutateAsync()
  }

  const handleSendMessage = async () => {
    if (!messageSubject.trim() || !messageContent.trim()) {
      toast.error("Please provide both subject and content for the message")
      return
    }
    await sendMessageMutation.mutateAsync()
  }

  const handleExport = () => {
    // Implement export functionality
    toast.success(`Exporting data for ${selectedCount} members`)
  }

  // Check if any selected members are banned
  const hasBannedMembers = selectedMembers.some(id => selectedStatuses[id] === 'BANNED')
  const hasUnbannedMembers = selectedMembers.some(id => selectedStatuses[id] !== 'BANNED')

  return (
    <div className="flex items-center justify-between bg-muted p-3 rounded-md">
      <span className="text-sm font-medium">
        {selectedCount} {selectedCount === 1 ? "member" : "members"} selected
      </span>
      <div className="flex gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleBulkApprove}
          disabled={bulkApproveMutation.isPending}
        >
          {bulkApproveMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <UserCheck className="mr-2 h-4 w-4" />
          )}
          Approve
        </Button>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setIsMessageDialogOpen(true)}
        >
          <Mail className="mr-2 h-4 w-4" />
          Message
        </Button>

        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>

        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setIsRoleDialogOpen(true)}
        >
          <Shield className="mr-2 h-4 w-4" />
          Assign Role
        </Button>

        <AlertDialog open={isBanDialogOpen} onOpenChange={setIsBanDialogOpen}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsBanDialogOpen(true)}
            className="text-amber-600 dark:text-amber-400"
            disabled={hasBannedMembers}
          >
            <Ban className="mr-2 h-4 w-4" />
            Ban
          </Button>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ban Multiple Members</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to ban {selectedCount} members? This will prevent them from accessing the system.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="banReason">Ban Reason</Label>
                <Textarea
                  id="banReason"
                  placeholder="Enter reason for banning"
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleBulkBan}
                disabled={bulkBanMutation.isPending || !banReason.trim()}
                className="bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-700"
              >
                {bulkBanMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Banning...
                  </>
                ) : (
                  <>Ban Members</>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          variant="outline"
          size="sm"
          onClick={handleBulkUnban}
          disabled={!hasBannedMembers || bulkUnbanMutation.isPending}
          className="text-green-600 dark:text-green-400"
        >
          {bulkUnbanMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Unbanning...
            </>
          ) : (
            <>
              <UserCheck className="mr-2 h-4 w-4" />
              Unban
            </>
          )}
        </Button>

        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <Button variant="outline" size="sm" onClick={() => setIsDeleteDialogOpen(true)} className="text-destructive">
            <Trash className="mr-2 h-4 w-4" />
            Delete
          </Button>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Multiple Members</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {selectedCount} members? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleBulkDelete}
                disabled={bulkDeleteMutation.isPending}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {bulkDeleteMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>Delete Members</>
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Message Dialog */}
        <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Message to Members</DialogTitle>
              <DialogDescription>
                Send a message to {selectedCount} selected members.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <input
                  id="subject"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter message subject"
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content">Message</Label>
                <Textarea
                  id="content"
                  placeholder="Enter your message"
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  rows={6}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSendMessage}
                disabled={sendMessageMutation.isPending || !messageSubject.trim() || !messageContent.trim()}
              >
                {sendMessageMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>Send Message</>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Role Assignment Dialog */}
        <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Role to Members</DialogTitle>
              <DialogDescription>
                Assign a role to {selectedCount} selected members.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="role">Select Role</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="KYC_ADMIN">KYC Admin</SelectItem>
                    <SelectItem value="GROUP_ADMIN">Group Admin</SelectItem>
                    <SelectItem value="CONTRIBUTION_ADMIN">Contribution Admin</SelectItem>
                    <SelectItem value="LOAN_ADMIN">Loan Admin</SelectItem>
                    <SelectItem value="GROUP_MEMBER">Group Member</SelectItem>
                    <SelectItem value="GUEST">Guest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleBulkRoleAssign}
                disabled={bulkRoleAssignMutation.isPending || !selectedRole}
              >
                {bulkRoleAssignMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>Assign Role</>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="ghost" size="sm" onClick={onClearSelection}>
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  )
}

