'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2, AlertCircle, Upload } from "lucide-react"

import { useToast } from "@/hooks/use-toast"
import { useUploadThing } from "@/lib/uploadthing"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Progress } from "@/components/ui/progress"
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { Toggle } from "@/components/ui/toggle"
import { 
  Bold, Italic, Underline as UnderlineIcon, List, 
  ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Heading3, Link as LinkIcon
} from "lucide-react"
import { useUser } from "@clerk/nextjs"

const formSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  groupRules: z.string().min(10, "Rules must be at least 10 characters"),
  monthlyContribution: z.number().min(1, "Monthly contribution must be greater than 0"),
  minContribution: z.number().min(0, "Minimum contribution must be 0 or greater"),
  loanInterestRate: z.number().min(0, "Loan interest rate must be 0 or greater"),
  image: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

export default function CreateGroup() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useUser()
  const [isLoading, setIsLoading] = useState(false)
  const [hasProfile, setHasProfile] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const { startUpload } = useUploadThing("cooperativeImage")

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      groupRules: "",
      monthlyContribution: 0,
      minContribution: 0,
      loanInterestRate: 0,
      image: "",
    },
  })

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
    onUpdate: ({ editor }) => {
      form.setValue('groupRules', editor.getHTML())
    },
  })

  // useEffect(() => {
  //   const checkProfile = async () => {
  //     try {
  //       const response = await fetch("/api/users/profile")
  //       const data = await response.json()
  //       setHasProfile(data.isComplete)
  //     } catch (error) {
  //       console.error("Failed to check profile:", error)
  //       setHasProfile(false)
  //     }
  //   }

  //   checkProfile()
  // }, [])

  const onSubmit = async (data: FormValues) => {
    try {
      setIsLoading(true)

      const response = await fetch("/api/cooperative/groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: data.name,
          description: data.description,
          groupRules: data.groupRules,
          monthlyContribution: data.monthlyContribution,
          minContribution: data.minContribution,
          loanInterestRate: data.loanInterestRate,
          image: data.image,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Failed to create group")
      }

      toast({
        title: "Group created successfully",
        description: "You can now start inviting members.",
      })
      
      router.push("/cooperative/groups")
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create group. Please try again.",
      })
    } finally {
      setIsLoading(false)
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

      const [res] = await startUpload([file]) || []
      
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (res?.url) {
        form.setValue("image", res.url)
        toast({
          title: "Image uploaded",
          description: "Your group image has been uploaded successfully.",
        })
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload image. Please try again.",
      })
    } finally {
      setUploadProgress(0)
    }
  }

  const addLink = () => {
    const url = window.prompt('URL')
    if (url) {
      editor?.chain().focus().setLink({ href: url }).run()
    }
  }

  // if (!hasProfile) {
  //   return (
  //     <div className="container max-w-4xl py-6">
  //       <Alert variant="destructive">
  //         <AlertCircle className="h-4 w-4" />
  //         <AlertDescription>
  //           Please complete your profile before creating a group.
  //           <Button 
  //             variant="link" 
  //             className="pl-2"
  //             onClick={() => router.push("/complete-profile")}
  //           >
  //             Complete Profile
  //           </Button>
  //         </AlertDescription>
  //       </Alert>
  //     </div>
  //   )
  // }

  return (
    <div className="container max-w-4xl py-6">
      <Card>
        <CardHeader>
          <CardTitle>Create a New Group</CardTitle>
          <CardDescription>
            Start your own cooperative group
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Group Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter group name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Describe your group's purpose and goals"
                        rows={4}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="groupRules"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Group Rules</FormLabel>
                    <FormControl>
                      <div className="border rounded-md">
                        <div className="border-b bg-muted p-2 flex flex-wrap gap-2">
                          <div className="flex gap-1 border-r pr-2">
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('heading', { level: 1 })}
                              onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                            >
                              <Heading1 className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('heading', { level: 2 })}
                              onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                            >
                              <Heading2 className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('heading', { level: 3 })}
                              onPressedChange={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                            >
                              <Heading3 className="h-4 w-4" />
                            </Toggle>
                          </div>
                          
                          <div className="flex gap-1 border-r pr-2">
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('bold')}
                              onPressedChange={() => editor?.chain().focus().toggleBold().run()}
                            >
                              <Bold className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('italic')}
                              onPressedChange={() => editor?.chain().focus().toggleItalic().run()}
                            >
                              <Italic className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('underline')}
                              onPressedChange={() => editor?.chain().focus().toggleUnderline().run()}
                            >
                              <UnderlineIcon className="h-4 w-4" />
                            </Toggle>
                          </div>

                          <div className="flex gap-1 border-r pr-2">
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('bulletList')}
                              onPressedChange={() => editor?.chain().focus().toggleBulletList().run()}
                            >
                              <List className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive('orderedList')}
                              onPressedChange={() => editor?.chain().focus().toggleOrderedList().run()}
                            >
                              <ListOrdered className="h-4 w-4" />
                            </Toggle>
                          </div>

                          <div className="flex gap-1 border-r pr-2">
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive({ textAlign: 'left' })}
                              onPressedChange={() => editor?.chain().focus().setTextAlign('left').run()}
                            >
                              <AlignLeft className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive({ textAlign: 'center' })}
                              onPressedChange={() => editor?.chain().focus().setTextAlign('center').run()}
                            >
                              <AlignCenter className="h-4 w-4" />
                            </Toggle>
                            <Toggle
                              size="sm"
                              pressed={editor?.isActive({ textAlign: 'right' })}
                              onPressedChange={() => editor?.chain().focus().setTextAlign('right').run()}
                            >
                              <AlignRight className="h-4 w-4" />
                            </Toggle>
                          </div>

                          <Toggle
                            size="sm"
                            pressed={editor?.isActive('link')}
                            onPressedChange={addLink}
                          >
                            <LinkIcon className="h-4 w-4" />
                          </Toggle>
                        </div>
                        <div className="p-4 min-h-[200px] prose prose-sm sm:prose-base">
                          <EditorContent editor={editor} />
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="monthlyContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Contribution (ZMW)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        value={field.value || 0}
                        onChange={e => field.onChange(Number(e.target.value))}
                        placeholder="Enter monthly contribution amount" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minimum Contribution (ZMW)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        value={field.value || 0}
                        onChange={e => field.onChange(Number(e.target.value))}
                        placeholder="Enter minimum contribution amount" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="loanInterestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Interest Rate (%)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                        value={field.value || 0}
                        onChange={e => field.onChange(Number(e.target.value))}
                        placeholder="Enter loan interest rate percentage" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <Label>Group Image</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isLoading}
                  />
                  {uploadProgress > 0 && (
                    <Progress value={uploadProgress} className="w-[100px]" />
                  )}
                </div>
              </div>

              <Button 
                type="submit"
                disabled={isLoading || uploadProgress > 0}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Group'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}

