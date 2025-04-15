"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUploader } from "@/components/organization/file-uploader"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  Search,
  Filter,
  MoreHorizontal,
  FileText,
  FilePlus,
  Download,
  Eye,
  Edit,
  Trash,
  Share2,
  FolderPlus,
  Folder,
  File,
  Image,
  FileSpreadsheet,
  FileIcon as FilePdf,
} from "lucide-react"

const documents = [
  {
    id: "1",
    name: "Group Constitution.pdf",
    type: "pdf",
    size: 1250000,
    uploadedBy: "John Doe",
    uploadedAt: "2023-07-15",
    group: "DigiPay Savings Group",
    category: "Legal",
    tags: ["constitution", "rules"],
    shared: true,
  },
  {
    id: "2",
    name: "Member Register.xlsx",
    type: "spreadsheet",
    size: 850000,
    uploadedBy: "Jane Smith",
    uploadedAt: "2023-07-10",
    group: "Community Investment Circle",
    category: "Members",
    tags: ["register", "contacts"],
    shared: false,
  },
  {
    id: "3",
    name: "Loan Agreement Template.docx",
    type: "document",
    size: 350000,
    uploadedBy: "Robert Johnson",
    uploadedAt: "2023-06-28",
    group: "Business Growth Fund",
    category: "Legal",
    tags: ["loan", "agreement", "template"],
    shared: true,
  },
  {
    id: "4",
    name: "Financial Report Q2.xlsx",
    type: "spreadsheet",
    size: 1500000,
    uploadedBy: "Sarah Williams",
    uploadedAt: "2023-06-15",
    group: "DigiPay Savings Group",
    category: "Financial",
    tags: ["report", "quarterly", "finance"],
    shared: false,
  },
  {
    id: "5",
    name: "Meeting Minutes - June.pdf",
    type: "pdf",
    size: 750000,
    uploadedBy: "Michael Brown",
    uploadedAt: "2023-06-10",
    group: "Family Support Network",
    category: "Meetings",
    tags: ["minutes", "meeting"],
    shared: true,
  },
  {
    id: "6",
    name: "Group Logo.png",
    type: "image",
    size: 2500000,
    uploadedBy: "Emily Davis",
    uploadedAt: "2023-05-20",
    group: "Healthcare Cooperative",
    category: "Marketing",
    tags: ["logo", "branding"],
    shared: true,
  },
  {
    id: "7",
    name: "Contribution Guidelines.pdf",
    type: "pdf",
    size: 450000,
    uploadedBy: "David Wilson",
    uploadedAt: "2023-05-15",
    group: "Youth Development Fund",
    category: "Guidelines",
    tags: ["contribution", "guidelines"],
    shared: false,
  },
]

const folders = [
  { id: "1", name: "Legal Documents", count: 12 },
  { id: "2", name: "Financial Reports", count: 8 },
  { id: "3", name: "Meeting Minutes", count: 15 },
  { id: "4", name: "Member Information", count: 5 },
  { id: "5", name: "Templates", count: 7 },
  { id: "6", name: "Marketing Materials", count: 3 },
]

export function DocumentManager() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [groupFilter, setGroupFilter] = useState("all")
  const [viewMode, setViewMode] = useState("list")
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isCreateFolderDialogOpen, setIsCreateFolderDialogOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])

  const handleCreateFolder = () => {
    if (!newFolderName) {
      toast.error("Please enter a folder name")
      return
    }

    toast.success(`Folder "${newFolderName}" created successfully`)
    setIsCreateFolderDialogOpen(false)
    setNewFolderName("")
  }

  const handleUploadComplete = () => {
    toast.success("Documents uploaded successfully")
    setIsUploadDialogOpen(false)
  }

  const handleDownload = (documentId: string) => {
    const document = documents.find((doc) => doc.id === documentId)
    if (document) {
      toast.success(`Downloading ${document.name}`)
    }
  }

  const handleDelete = (documentId: string) => {
    toast.success("Document deleted successfully")
  }

  const handleShare = (documentId: string) => {
    toast.success("Sharing options opened")
  }

  const toggleDocumentSelection = (documentId: string) => {
    setSelectedDocuments((prev) =>
      prev.includes(documentId) ? prev.filter((id) => id !== documentId) : [...prev, documentId],
    )
  }

  const selectAllDocuments = () => {
    if (selectedDocuments.length === filteredDocuments.length) {
      setSelectedDocuments([])
    } else {
      setSelectedDocuments(filteredDocuments.map((doc) => doc.id))
    }
  }

  const handleBulkAction = (action: string) => {
    if (selectedDocuments.length === 0) {
      toast.error("No documents selected")
      return
    }

    toast.success(`${action} applied to ${selectedDocuments.length} documents`)
    setSelectedDocuments([])
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FilePdf className="h-5 w-5 text-red-500" />
      case "spreadsheet":
        return <FileSpreadsheet className="h-5 w-5 text-green-500" />
      case "document":
        return <FileText className="h-5 w-5 text-blue-500" />
      case "image":
        return <Image className="h-5 w-5 text-purple-500" />
      default:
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

  // Get all unique categories and groups
  const categories = Array.from(new Set(documents.map((doc) => doc.category)))
  const groups = Array.from(new Set(documents.map((doc) => doc.group)))

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (categoryFilter === "all" || doc.category === categoryFilter) &&
      (groupFilter === "all" || doc.group === groupFilter),
  )

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Document Manager</CardTitle>
              <CardDescription>Upload, organize, and share documents across your groups</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <FilePlus className="h-4 w-4" />
                    Upload
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Upload Documents</DialogTitle>
                    <DialogDescription>Upload documents to share with your groups</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <FileUploader accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" maxSize={10} multiple />

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Group</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a group" />
                        </SelectTrigger>
                        <SelectContent>
                          {groups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {group}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Category</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Tags (comma separated)</label>
                      <Input placeholder="Enter tags" />
                    </div>

                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="share-documents" className="h-4 w-4 rounded border-gray-300" />
                      <label htmlFor="share-documents" className="text-sm">
                        Share with all group members
                      </label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleUploadComplete}>Upload</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isCreateFolderDialogOpen} onOpenChange={setIsCreateFolderDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <FolderPlus className="h-4 w-4" />
                    New Folder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Folder</DialogTitle>
                    <DialogDescription>Create a new folder to organize your documents</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Folder Name</label>
                      <Input
                        placeholder="Enter folder name"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Group (Optional)</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Groups</SelectItem>
                          {groups.map((group) => (
                            <SelectItem key={group} value={group}>
                              {group}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateFolderDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateFolder}>Create Folder</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={groupFilter} onValueChange={setGroupFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Groups</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>

              <Tabs value={viewMode} onValueChange={setViewMode} className="hidden sm:block">
                <TabsList className="grid w-[120px] grid-cols-2">
                  <TabsTrigger value="list">List</TabsTrigger>
                  <TabsTrigger value="grid">Grid</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {selectedDocuments.length > 0 && (
            <div className="flex items-center justify-between bg-muted p-2 rounded-md">
              <span className="text-sm">{selectedDocuments.length} documents selected</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Download")}>
                  <Download className="mr-2 h-3 w-3" />
                  Download
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("Share")}>
                  <Share2 className="mr-2 h-3 w-3" />
                  Share
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive"
                  onClick={() => handleBulkAction("Delete")}
                >
                  <Trash className="mr-2 h-3 w-3" />
                  Delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedDocuments([])}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-3">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Folders</CardTitle>
                </CardHeader>
                <CardContent className="py-0">
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-1 pr-3">
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <div>
                          <Folder className="mr-2 h-4 w-4" />
                          All Documents
                        </div>
                      </Button>
                      {folders.map((folder) => (
                        <Button key={folder.id} variant="ghost" className="w-full justify-start" asChild>
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center">
                              <Folder className="mr-2 h-4 w-4" />
                              {folder.name}
                            </div>
                            <Badge variant="outline" className="ml-auto">
                              {folder.count}
                            </Badge>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-12 md:col-span-9">
              {viewMode === "list" ? (
                <div className="rounded-md border overflow-hidden">
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader className="sticky top-0 bg-background z-10">
                        <TableRow>
                          <TableHead className="w-[40px]">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-gray-300"
                              checked={
                                selectedDocuments.length > 0 && selectedDocuments.length === filteredDocuments.length
                              }
                              onChange={selectAllDocuments}
                              aria-label="Select all documents"
                            />
                          </TableHead>
                          <TableHead className="min-w-[250px]">Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Group</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead>Uploaded</TableHead>
                          <TableHead>Shared</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredDocuments.map((document) => (
                          <TableRow key={document.id}>
                            <TableCell>
                              <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300"
                                checked={selectedDocuments.includes(document.id)}
                                onChange={() => toggleDocumentSelection(document.id)}
                                aria-label={`Select ${document.name}`}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getFileIcon(document.type)}
                                <span className="font-medium">{document.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>{document.category}</TableCell>
                            <TableCell>{document.group}</TableCell>
                            <TableCell>{formatFileSize(document.size)}</TableCell>
                            <TableCell>{document.uploadedAt}</TableCell>
                            <TableCell>
                              <Badge variant={document.shared ? "default" : "outline"}>
                                {document.shared ? "Shared" : "Private"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleDownload(document.id)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleShare(document.id)}
                                >
                                  <Share2 className="h-4 w-4" />
                                </Button>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                      <span className="sr-only">Open menu</span>
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleDownload(document.id)}>
                                      <Download className="mr-2 h-4 w-4" />
                                      Download
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Eye className="mr-2 h-4 w-4" />
                                      View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                      <Edit className="mr-2 h-4 w-4" />
                                      Rename
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleShare(document.id)}>
                                      <Share2 className="mr-2 h-4 w-4" />
                                      Share
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => handleDelete(document.id)}
                                    >
                                      <Trash className="mr-2 h-4 w-4" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredDocuments.map((document) => (
                    <Card key={document.id} className="relative">
                      <div className="absolute top-2 right-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300"
                          checked={selectedDocuments.includes(document.id)}
                          onChange={() => toggleDocumentSelection(document.id)}
                          aria-label={`Select ${document.name}`}
                        />
                      </div>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          {getFileIcon(document.type)}
                          <CardTitle className="text-base truncate pr-6">{document.name}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Category</p>
                              <p className="font-medium">{document.category}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Size</p>
                              <p className="font-medium">{formatFileSize(document.size)}</p>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Group</p>
                            <p className="text-sm truncate">{document.group}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">Uploaded {document.uploadedAt}</p>
                            <Badge variant={document.shared ? "default" : "outline"} className="text-xs">
                              {document.shared ? "Shared" : "Private"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-between pt-2">
                        <Button variant="outline" size="sm" onClick={() => handleDownload(document.id)}>
                          <Download className="mr-2 h-3 w-3" />
                          Download
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleShare(document.id)}>
                              <Share2 className="mr-2 h-4 w-4" />
                              Share
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(document.id)}>
                              <Trash className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{filteredDocuments.length}</span> of{" "}
            <span className="font-medium">{documents.length}</span> documents
          </p>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export List
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

