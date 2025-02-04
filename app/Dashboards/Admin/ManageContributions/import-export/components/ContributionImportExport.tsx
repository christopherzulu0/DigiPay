'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { Download, Upload, AlertCircle, FileSpreadsheet, Loader2 } from "lucide-react"
import * as XLSX from 'xlsx'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

interface ImportResult {
  success: boolean
  results: {
    successful: number
    failed: number
    details: Array<{
      success: boolean
      error?: string
      record: any
    }>
  }
}

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
}

// Function to process import records by removing userName
const processImportRecords = (rawRecords: any[]): any[] => {
  return rawRecords.map(record => {
    // Create a new object without the userName field
    const { userName, ...processedRecord } = record
    return processedRecord
  })
}

export function ContributionImportExport() {
  const { toast } = useToast()
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [isDownloadingCSV, setIsDownloadingCSV] = useState(false)
  const [isDownloadingExcel, setIsDownloadingExcel] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  // Fetch users for template
  const { data: users, isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['users-for-template'],
    queryFn: async () => {
      const response = await axios.get('/api/users')
      return response.data
    }
  })

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      setIsExporting(true)
      
      // Fetch the data
      const response = await axios.get('/api/contributions/import-export')
      const data = response.data

      if (!data || data.length === 0) {
        toast({
          variant: "destructive",
          title: "No Data",
          description: "There are no contributions to export.",
        })
        return
      }

      if (format === 'csv') {
        // Convert to CSV
        const headers = Object.keys(data[0]).join(',')
        const rows = data.map((row: any) => Object.values(row).join(','))
        const csv = [headers, ...rows].join('\n')

        // Create and download file
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `contributions_export_${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      } else {
        // Convert to XLSX
        const ws = XLSX.utils.json_to_sheet(data)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Contributions')
        XLSX.writeFile(wb, `contributions_export_${new Date().toISOString().split('T')[0]}.xlsx`)
      }

      toast({
        title: "Export Successful",
        description: `${data.length} contributions have been exported as ${format.toUpperCase()}`,
      })
    } catch (error) {
      console.error('Export error:', error)
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: error instanceof Error ? error.message : "There was an error exporting the data. Please try again.",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const downloadTemplate = async (format: 'csv' | 'xlsx') => {
    try {
      if (format === 'csv') {
        setIsDownloadingCSV(true)
      } else {
        setIsDownloadingExcel(true)
      }
      
      if (isLoadingUsers) {
        toast({
          title: "Loading Users",
          description: "Please wait while we load user data...",
        })
        return
      }

      if (!users || users.length === 0) {
        toast({
          variant: "destructive",
          title: "No Users Available",
          description: "Could not load user data for the template. Please try again.",
        })
        return
      }

      // Fetch existing contributions
      const contributionsResponse = await axios.get('/api/contributions/import-export')
      const existingContributions = contributionsResponse.data || []

      // Create template rows for each user
      const template = users.map((user: User) => {
        const userContribution = existingContributions.find((c: any) => String(c.userId) === String(user.id))
        
        // Format dates to only show the date part (YYYY-MM-DD)
        const formatDate = (dateString: string | null | undefined) => {
          if (!dateString) return ''
          return new Date(dateString).toISOString().split('T')[0]
        }
        
        return {
          id: userContribution?.id || '',
          userId: String(user.id),
          userName: `${user.firstName} ${user.lastName} `,
          amount: userContribution?.amount || '',
          contributionDate: formatDate(userContribution?.contributionDate),
          paymentMethod: userContribution?.paymentMethod || '',
          status: userContribution?.status || 'PENDING',
          notes: userContribution?.notes || '',
          approvedById: userContribution?.approvedById || '',
          approvedAt: formatDate(userContribution?.approvedAt)
        }
      })

      if (format === 'csv') {
        const headers = Object.keys(template[0]).join(',')
        const rows = template.map(row => Object.values(row).join(','))
        const csv = [headers, ...rows].join('\n')
        
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'contribution_import_template.csv'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      } else {
        const ws = XLSX.utils.json_to_sheet(template)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Template')
        XLSX.writeFile(wb, 'contribution_import_template.xlsx')
      }

      toast({
        title: "Template Downloaded",
        description: `Template includes ${users.length} users. The userName column is for reference only and will be ignored during import.`,
      })
    } catch (error) {
      console.error('Template download error:', error)
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was an error downloading the template. Please try again.",
      })
    } finally {
      if (format === 'csv') {
        setIsDownloadingCSV(false)
      } else {
        setIsDownloadingExcel(false)
      }
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsImporting(true)
      setIsUploading(true)
      setImportErrors([])

      const fileReader = new FileReader()
      
      const readFileAsync = () => new Promise((resolve, reject) => {
        fileReader.onload = (e) => resolve(e.target?.result)
        fileReader.onerror = (error) => reject(error)
        
        if (file.name.endsWith('.csv')) {
          fileReader.readAsText(file)
        } else if (file.name.endsWith('.xlsx')) {
          fileReader.readAsBinaryString(file)
        }
      })

      const data = await readFileAsync()
      let records: any[] = []
      
      if (file.name.endsWith('.csv')) {
        // Parse CSV
        const text = data as string
        const rows = text.split('\n')
        const headers = rows[0].split(',')
        const rawRecords = rows.slice(1).map(row => {
          const values = row.split(',')
          return headers.reduce((obj, header, index) => {
            obj[header.trim()] = values[index]?.trim()
            return obj
          }, {} as any)
        })
        records = processImportRecords(rawRecords)
      } else if (file.name.endsWith('.xlsx')) {
        // Parse XLSX
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName = workbook.SheetNames[0]
        const rawRecords = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        records = processImportRecords(rawRecords)
      }

      if (!records || records.length === 0) {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "The file appears to be empty. Please check the file and try again.",
        })
        return
      }

      // Send records to the API
      const response = await axios.post('/api/contributions/import-export', { 
        records,
        mode: 'upsert' // This indicates we want to update existing records and add new ones
      })
      
      const result: ImportResult = response.data

      if (result.success) {
        toast({
          title: "Import Successful",
          description: `Successfully processed ${result.results.successful} records. ${result.results.failed} records failed.`,
        })

        // Show errors if any
        const errors = result.results.details
          .filter(detail => !detail.success)
          .map(detail => `Row ${detail.record.id || 'Unknown'}: ${detail.error}`)
        
        if (errors.length > 0) {
          setImportErrors(errors)
        }
      }
    } catch (error) {
      console.error('Import error:', error)
      if (axios.isAxiosError(error) && error.response?.data?.error) {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: error.response.data.error,
        })
      } else {
        toast({
          variant: "destructive",
          title: "Import Failed",
          description: "There was an error importing the data. Please check the file format and try again.",
        })
      }
    } finally {
      setIsImporting(false)
      setIsUploading(false)
      // Reset the input
      event.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Import/Export Contributions</CardTitle>
          <CardDescription>
            Import or export contribution data in CSV or Excel format
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Section */}
          {/* <div className="space-y-4">
            <h3 className="text-lg font-medium">Export Data</h3>
            <div className="flex gap-4">
              <Button
                onClick={() => handleExport('csv')}
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                Export as CSV
              </Button>
              <Button
                onClick={() => handleExport('xlsx')}
                disabled={isExporting}
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                )}
                Export as Excel
              </Button>
            </div>
          </div> */}
            <Button
                  variant="outline"
                  onClick={() => downloadTemplate('xlsx')}
                  disabled={isDownloadingExcel || isLoadingUsers}
                >
                  {isDownloadingExcel ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Download Excel Template
                </Button>
          {/* Import Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Import Data</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                {/* <Button
                  variant="outline"
                  onClick={() => downloadTemplate('csv')}
                  disabled={isDownloadingCSV || isLoadingUsers}
                >
                  {isDownloadingCSV ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  Download CSV Template
                </Button> */}
               
              </div>
              
              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleImport}
                  disabled={isUploading}
                  className="max-w-sm"
                />
                {isUploading && (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Uploading...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {importErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Import Errors</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4 mt-2">
                  {importErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
} 