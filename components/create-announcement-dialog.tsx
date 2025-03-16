"use client"

import React, { useState } from "react"
import { useUser } from "@clerk/nextjs"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface CreateAnnouncementDialogProps {
  cooperativeId: number
  children: React.ReactNode
}

export function CreateAnnouncementDialog({ cooperativeId, children }: CreateAnnouncementDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user } = useUser()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
    if (!cooperativeId) {
      alert("Invalid cooperative ID")
      return
    }

    setIsSubmitting(true)

    try {
      // Log the data being sent
      console.log('Sending announcement data:', {
        title,
        content,
        cooperativeId,
      })

      const response = await fetch("/api/cooperative/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          cooperativeId: cooperativeId, // Make sure cooperativeId is a number
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create announcement")
      }

      const data = await response.json()
      console.log('Announcement created:', data)
      
      setTitle("")
      setContent("")
      setOpen(false)
    } catch (error) {
      console.error('Error in handleSubmit:', error)
      alert(error instanceof Error ? error.message : "Failed to create announcement")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Add validation for cooperativeId
  if (!cooperativeId) {
    return null // Or some error UI
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Announcement</DialogTitle>
          <DialogDescription>
            Share an announcement with your cooperative group.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                className="col-span-3"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={1}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="content" className="text-right">
                Content
              </Label>
              <Textarea
                id="content"
                className="col-span-3"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                minLength={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              type="submit" 
              disabled={isSubmitting || !title.trim() || !content.trim()}
            >
              {isSubmitting ? "Creating..." : "Post Announcement"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

