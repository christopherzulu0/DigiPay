"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Download, Upload, RefreshCw, Search } from "lucide-react"
import Link from "next/link"
import { DateRangePicker } from "@/components/date-range-picker"
import { NotificationCenter } from "@/components/organization/notification-center"
import { Input } from "@/components/ui/input"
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
import { toast } from "sonner"

export function OrganizationHeader() {
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [exportFormat, setExportFormat] = useState("csv")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleImport = () => {
    if (!importFile) {
      toast.error("Please select a file to import")
      return
    }

    // Simulate import process
    toast.success(`Importing data from ${importFile.name}`)
    setIsImportDialogOpen(false)
    setImportFile(null)
  }

  const handleExport = () => {
    // Simulate export process
    toast.success(`Exporting data in ${exportFormat.toUpperCase()} format`)
    setIsExportDialogOpen(false)
  }

  const handleRefresh = () => {
    setIsRefreshing(true)

    // Simulate refresh process
    setTimeout(() => {
      toast.success("Data refreshed successfully")
      setIsRefreshing(false)
    }, 1000)
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Organization</h1>
        <p className="text-muted-foreground">Manage your groups, cooperatives and financial communities</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search organizations..." className="pl-8 w-full md:w-[200px] h-9" />
        </div>

        <DateRangePicker className="hidden md:block" />

        <Link href="/super-user/organization/create-group">
          <Button size="sm" className="h-9">
            <Plus className="h-4 w-4 mr-1" />
            Create Group
          </Button>
        </Link>

        <NotificationCenter />

        <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Export Data</DialogTitle>
              <DialogDescription>Choose a format to export your organization data</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Export Format</Label>
                <Select value={exportFormat} onValueChange={setExportFormat}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">CSV</SelectItem>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Data Range</Label>
                <Select defaultValue="all">
                  <SelectTrigger>
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Data</SelectItem>
                    <SelectItem value="current">Current View</SelectItem>
                    <SelectItem value="filtered">Filtered Data</SelectItem>
                    <SelectItem value="selected">Selected Items</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleExport}>Export Data</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Upload className="h-4 w-4 mr-1" />
              Import
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Import Data</DialogTitle>
              <DialogDescription>Upload a file to import organization data</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>File</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    accept=".csv,.xlsx,.json"
                    onChange={(e) => e.target.files && setImportFile(e.target.files[0])}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm font-medium">
                        {importFile ? importFile.name : "Click to upload or drag and drop"}
                      </p>
                      <p className="text-xs text-muted-foreground">Supports CSV, Excel, and JSON files</p>
                    </div>
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Import Options</Label>
                <Select defaultValue="merge">
                  <SelectTrigger>
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="merge">Merge with existing data</SelectItem>
                    <SelectItem value="replace">Replace existing data</SelectItem>
                    <SelectItem value="append">Append to existing data</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsImportDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleImport}>Import Data</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          aria-label="Refresh data"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>
    </div>
  )
}

