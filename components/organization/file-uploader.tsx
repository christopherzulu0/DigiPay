"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, X, FileText, Image, File } from "lucide-react"
import { toast } from "sonner"

interface FileUploaderProps {
  accept?: string
  maxSize?: number // in MB
  multiple?: boolean
  onFilesSelected?: (files: File[]) => void
}

export function FileUploader({ accept = "*/*", maxSize = 10, multiple = false, onFilesSelected }: FileUploaderProps) {
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileList = Array.from(e.target.files)

      // Check file size
      const oversizedFiles = fileList.filter((file) => file.size > maxSize * 1024 * 1024)
      if (oversizedFiles.length > 0) {
        toast.error(`File(s) exceed the ${maxSize}MB limit`)
        return
      }

      if (multiple) {
        setFiles((prev) => [...prev, ...fileList])
        onFilesSelected?.([...files, ...fileList])
      } else {
        setFiles(fileList)
        onFilesSelected?.(fileList)
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    if (e.dataTransfer.files) {
      const fileList = Array.from(e.dataTransfer.files)

      // Check file size
      const oversizedFiles = fileList.filter((file) => file.size > maxSize * 1024 * 1024)
      if (oversizedFiles.length > 0) {
        toast.error(`File(s) exceed the ${maxSize}MB limit`)
        return
      }

      if (multiple) {
        setFiles((prev) => [...prev, ...fileList])
        onFilesSelected?.([...files, ...fileList])
      } else {
        setFiles(fileList)
        onFilesSelected?.(fileList)
      }
    }
  }

  const removeFile = (index: number) => {
    const newFiles = [...files]
    newFiles.splice(index, 1)
    setFiles(newFiles)
    onFilesSelected?.(newFiles)
  }

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) {
      return <Image className="h-5 w-5 text-blue-500" />
    } else if (file.type.includes("pdf")) {
      return <FileText className="h-5 w-5 text-red-500" />
    } else {
      return <File className="h-5 w-5 text-gray-500" />
    }
  }

  const formatFileSize = (size: number) => {
    if (size < 1024) {
      return `${size} B`
    } else if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`
    } else {
      return `${(size / (1024 * 1024)).toFixed(1)} MB`
    }
  }

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center ${
          isDragging ? "border-primary bg-primary/5" : "border-border"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
        />
        <div className="flex flex-col items-center justify-center space-y-2 cursor-pointer">
          <Upload className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">Drag & drop {multiple ? "files" : "a file"} here, or click to browse</p>
          <p className="text-xs text-muted-foreground">
            {multiple ? "Files" : "File"} should be less than {maxSize}MB
          </p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getFileIcon(file)}
                    <div className="space-y-1">
                      <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFile(index)
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

