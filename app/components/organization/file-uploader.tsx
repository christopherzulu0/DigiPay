"use client"

import { useUploadThing } from "@/lib/uploadthing"
import { useCallback, useState } from "react"
import { toast } from "sonner"
import { useDropzone } from "react-dropzone"
import { ImageIcon, Loader2 } from "lucide-react"

export interface FileUploaderProps {
  accept: string
  maxSize: number
  onUpload: (url: string) => void
}

export function FileUploader({ accept, maxSize, onUpload }: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false)
  const { startUpload } = useUploadThing("cooperativeImage")

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    try {
      setIsUploading(true)
      const file = acceptedFiles[0]
      
      if (!file) {
        toast.error("No file selected")
        return
      }

      if (file.size > maxSize * 1024 * 1024) {
        toast.error(`File size must be less than ${maxSize}MB`)
        return
      }

      const res = await startUpload([file])
      
      if (!res?.[0]?.url) {
        throw new Error("Upload failed")
      }

      onUpload(res[0].url)
      toast.success("File uploaded successfully")
    } catch (error) {
      console.error("Upload error:", error)
      toast.error("Failed to upload file")
    } finally {
      setIsUploading(false)
    }
  }, [maxSize, onUpload, startUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif"]
    },
    maxFiles: 1,
    maxSize: maxSize * 1024 * 1024
  })

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
        isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      }`}
    >
      <input {...getInputProps()} />
      {isUploading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Uploading...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <ImageIcon className="h-8 w-8 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">
              {isDragActive ? "Drop the file here" : "Click to upload or drag and drop"}
            </p>
            <p className="text-xs text-muted-foreground">
              {accept} up to {maxSize}MB
            </p>
          </div>
        </div>
      )}
    </div>
  )
} 