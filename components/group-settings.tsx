"use client"

import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Toggle } from "@/components/ui/toggle"
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { 
  Bold, Italic, Underline as UnderlineIcon, List, 
  ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Heading3, Link as LinkIcon
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useUploadThing } from "@/lib/uploadthing"
import { Progress } from "@/components/ui/progress"
import { Upload } from "lucide-react"
import * as React from "react"

interface Settings {
  name: string
  description: string
  monthlyContribution: number
  minContribution: number
  loanInterestRate: number
  groupRules: string
  image: string | null
}

export function GroupSettings() {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Settings | null>(null)
  const queryClient = useQueryClient()
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const { startUpload } = useUploadThing("cooperativeImage")

  const editor = useEditor({
    extensions: [
      StarterKit,
      Heading.configure({
        levels: [1, 2, 3],
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
      Link.configure({
        openOnClick: false,
      }),
    ],
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base mx-auto focus:outline-none',
      },
    },
    content: '',
    editable: isEditing,
    onUpdate: ({ editor }) => {
      handleChange('groupRules', editor.getHTML())
    },
  })

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await fetch('/api/cooperative/settings')
      if (!response.ok) throw new Error('Failed to fetch settings')
      return response.json()
    }
  })

  const updateSettings = useMutation({
    mutationFn: async (newSettings: Partial<Settings>) => {
      const response = await fetch('/api/cooperative/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      })
      if (!response.ok) throw new Error('Failed to update settings')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
      toast.success('Settings updated successfully')
      setIsEditing(false)
    },
    onError: () => {
      toast.error('Failed to update settings')
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData) return
    updateSettings.mutate(formData)
  }

  const handleChange = (field: keyof Settings, value: string | number | boolean) => {
    if (!formData) return
    setFormData(prev => prev ? { ...prev, [field]: value } : null)
  }

  const addLink = () => {
    const url = window.prompt('URL')
    if (url) {
      editor?.chain().focus().setLink({ href: url }).run()
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadProgress(0)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 5
        })
      }, 100)

      const uploadResult = await startUpload([file])
      const res = uploadResult?.[0]
      
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (res?.url) {
        handleChange('image', res.url)
        toast.success('Image uploaded successfully')
      }
    } catch (error) {
      toast.error('Failed to upload image')
    } finally {
      setUploadProgress(0)
    }
  }

  useEffect(() => {
    if (settings) {
      setFormData(settings)
    }
  }, [settings])

  useEffect(() => {
    if (editor && settings?.groupRules) {
      editor.commands.setContent(settings.groupRules)
    }
  }, [editor, settings?.groupRules])

  useEffect(() => {
    if (editor) {
      editor.setEditable(isEditing)
    }
  }, [editor, isEditing])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-6">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Group Settings</CardTitle>
          <CardDescription>Manage your cooperative group settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Group Name</Label>
              <Input
                id="name"
                value={formData?.name ?? settings?.name ?? ''}
                onChange={(e) => handleChange('name', e.target.value)}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData?.description ?? settings?.description ?? ''}
                onChange={(e) => handleChange('description', e.target.value)}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthlyContribution">Monthly Contribution (ZMK)</Label>
              <Input
                id="monthlyContribution"
                type="number"
                value={formData?.monthlyContribution ?? settings?.monthlyContribution ?? 0}
                onChange={(e) => handleChange('monthlyContribution', Number(e.target.value))}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minContribution">Minimum Contribution (ZMK)</Label>
              <Input
                id="minContribution"
                type="number"
                value={formData?.minContribution ?? settings?.minContribution ?? 0}
                onChange={(e) => handleChange('minContribution', Number(e.target.value))}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="loanInterestRate">Loan Interest Rate (%)</Label>
              <Input
                id="loanInterestRate"
                type="number"
                step="0.01"
                value={formData?.loanInterestRate ?? settings?.loanInterestRate ?? 0}
                onChange={(e) => handleChange('loanInterestRate', Number(e.target.value))}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="groupRules">Group Rules</Label>
              <div className="border rounded-md">
                <div className="border-b bg-muted p-2 flex flex-wrap gap-2">
                  <div className="flex gap-1 border-r pr-2">
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('heading', { level: 1 })}
                      onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                      disabled={!isEditing}
                    >
                      <Heading1 className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('heading', { level: 2 })}
                      onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                      disabled={!isEditing}
                    >
                      <Heading2 className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('heading', { level: 3 })}
                      onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                      disabled={!isEditing}
                    >
                      <Heading3 className="h-4 w-4" />
                    </Toggle>
                  </div>
                  
                  <div className="flex gap-1 border-r pr-2">
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('bold')}
                      onPressedChange={() => editor?.chain().focus().toggleBold().run()}
                      disabled={!isEditing}
                    >
                      <Bold className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('italic')}
                      onPressedChange={() => editor?.chain().focus().toggleItalic().run()}
                      disabled={!isEditing}
                    >
                      <Italic className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('underline')}
                      onPressedChange={() => editor?.chain().focus().toggleUnderline().run()}
                      disabled={!isEditing}
                    >
                      <UnderlineIcon className="h-4 w-4" />
                    </Toggle>
                  </div>

                  <div className="flex gap-1 border-r pr-2">
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('bulletList')}
                      onPressedChange={() => editor?.chain().focus().toggleBulletList().run()}
                      disabled={!isEditing}
                    >
                      <List className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive('orderedList')}
                      onPressedChange={() => editor?.chain().focus().toggleOrderedList().run()}
                      disabled={!isEditing}
                    >
                      <ListOrdered className="h-4 w-4" />
                    </Toggle>
                  </div>

                  <div className="flex gap-1 border-r pr-2">
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive({ textAlign: 'left' })}
                      onPressedChange={() => editor?.chain().focus().setTextAlign('left').run()}
                      disabled={!isEditing}
                    >
                      <AlignLeft className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive({ textAlign: 'center' })}
                      onPressedChange={() => editor?.chain().focus().setTextAlign('center').run()}
                      disabled={!isEditing}
                    >
                      <AlignCenter className="h-4 w-4" />
                    </Toggle>
                    <Toggle
                      size="sm"
                      pressed={editor?.isActive({ textAlign: 'right' })}
                      onPressedChange={() => editor?.chain().focus().setTextAlign('right').run()}
                      disabled={!isEditing}
                    >
                      <AlignRight className="h-4 w-4" />
                    </Toggle>
                  </div>

                  <Toggle
                    size="sm"
                    pressed={editor?.isActive('link')}
                    onPressedChange={addLink}
                    disabled={!isEditing}
                  >
                    <LinkIcon className="h-4 w-4" />
                  </Toggle>
                </div>
                <div className="p-4 min-h-[200px] prose prose-sm sm:prose-base">
                  <EditorContent editor={editor} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Group Image</Label>
              <div className="flex flex-col gap-4">
                {(formData?.image || settings?.image) && (
                  <div className="relative h-48 rounded-lg overflow-hidden">
                    <img
                      src={formData?.image ?? settings?.image ?? ''}
                      alt="Group image"
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}
                <div className="flex items-center gap-4">
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={!isEditing || uploadProgress > 0}
                    className="max-w-[300px]"
                  />
                  {uploadProgress > 0 && (
                    <div className="flex items-center gap-2">
                      <Progress value={uploadProgress} className="w-[100px]" />
                      <Upload className="h-4 w-4 animate-pulse" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            {isEditing ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false)
                    setFormData(settings ?? null)
                  }}
                  type="button"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateSettings.isPending}>
                  {updateSettings.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)} type="button">
                Edit Settings
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  )
}

