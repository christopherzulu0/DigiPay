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
      
      // Fetch template data from the API
      const response = await axios.get('/api/contributions/import-export')
      const { templateData, metadata } = response.data

      if (!templateData || templateData.length === 0) {
        toast({
          variant: "destructive",
          title: "No Data Available",
          description: "Could not load contribution data for the template.",
        })
        return
      }

      if (format === 'xlsx') {
        // Create workbook
        const wb = XLSX.utils.book_new()

        // Define headers
        const headers = [
          'userId',
          'cooperativeId',
          'amount',
          'contributionDate',
          'paymentMethod',
          'status',
          'notes',
          'approvedById',
          'approvedAt',
          'referenceNumber',
          'transactionType'
        ]

        // Create main contributions sheet with existing data
        const data = [
          headers,
          ...templateData.map(contribution => [
            contribution.userId,
            contribution.cooperativeId,
            contribution.amount,
            new Date(contribution.contributionDate).toISOString().split('T')[0],
            contribution.paymentMethod,
            contribution.status,
            contribution.notes || '',
            contribution.approvedById || '',
            contribution.approvedAt ? new Date(contribution.approvedAt).toISOString().split('T')[0] : '',
            contribution.referenceNumber || '',
            contribution.transactionType || ''
          ])
        ]

        const ws = XLSX.utils.aoa_to_sheet(data)

        // Add data validation for cooperatives
        const cooperativeValidation = {
          type: 'list',
          formulae: [`'Cooperatives'!$B$2:$B$${metadata.cooperatives.length + 1}`]
        }
        ws['!dataValidation'] = {
          'B2:B1000': cooperativeValidation // cooperativeId is in column B
        }

        // Add data validation for transaction types
        const transactionTypeValidation = {
          type: 'list',
          formulae: [`'Transaction Types'!$B$2:$B$${metadata.transactionTypes.length + 1}`]
        }
        ws['!dataValidation'] = {
          ...ws['!dataValidation'],
          'K2:K1000': transactionTypeValidation // transactionType is in column K
        }

        // Create cooperatives sheet
        const cooperativesData = [
          ['ID', 'Name'],
          ...metadata.cooperatives.map((coop: { id: number; name: string }) => [coop.id, coop.name])
        ]
        const cooperativesWs = XLSX.utils.aoa_to_sheet(cooperativesData)
        XLSX.utils.book_append_sheet(wb, cooperativesWs, 'Cooperatives')

        // Create transaction types sheet
        const transactionTypesData = [
          ['ID', 'Name'],
          ...metadata.transactionTypes.map((type: { id: number; name: string }) => [type.id, type.name])
        ]
        const transactionTypesWs = XLSX.utils.aoa_to_sheet(transactionTypesData)
        XLSX.utils.book_append_sheet(wb, transactionTypesWs, 'Transaction Types')

        // Add main contributions sheet last
        XLSX.utils.book_append_sheet(wb, ws, 'Contributions')

        // Add instructions sheet
        const instructions = [
          ['Instructions for Importing Contributions'],
          [''],
          ['1. Required Fields:'],
          ['   - userId: The ID of the user making the contribution'],
          ['   - cooperativeId: The ID of the cooperative (use dropdown)'],
          ['   - amount: The contribution amount'],
          ['   - contributionDate: Date of contribution (YYYY-MM-DD)'],
          ['   - paymentMethod: Method of payment'],
          ['   - status: PENDING, APPROVED, or REJECTED'],
          [''],
          ['2. Optional Fields:'],
          ['   - notes: Any additional notes'],
          ['   - approvedById: ID of the approving user'],
          ['   - approvedAt: Approval date (YYYY-MM-DD)'],
          ['   - referenceNumber: Transaction reference number'],
          ['   - transactionType: Type of transaction (use dropdown)'],
          [''],
          ['3. Validation Rules:'],
          ['   - cooperativeId must match an existing cooperative'],
          ['   - transactionType must match an existing type'],
          ['   - amount must be a positive number'],
          ['   - dates must be in YYYY-MM-DD format'],
          [''],
          ['4. Tips:'],
          ['   - Use the dropdowns for cooperativeId and transactionType'],
          ['   - Copy existing rows to maintain format'],
          ['   - Do not modify the Cooperatives and Transaction Types sheets']
        ]
        const instructionsWs = XLSX.utils.aoa_to_sheet(instructions)
        XLSX.utils.book_append_sheet(wb, instructionsWs, 'Instructions')

        // Write the file
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'contribution_import_template.xlsx'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)

      toast({
        title: "Template Downloaded",
          description: "Template includes all necessary fields and validation rules.",
      })
      }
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
        
        if (file.name.endsWith('.xlsx')) {
          fileReader.readAsBinaryString(file)
        } else {
          reject(new Error('Only Excel (.xlsx) files are supported'))
        }
      })

      const data = await readFileAsync()
      const workbook = XLSX.read(data, { type: 'binary' })
      
      // Get the Contributions sheet
      const contributionsSheet = workbook.Sheets['Contributions']
      if (!contributionsSheet) {
        throw new Error('Could not find the Contributions sheet in the file')
      }

      // Convert sheet to JSON
      const rawRecords = XLSX.utils.sheet_to_json(contributionsSheet)
      
      // Process and validate records
      const processedRecords = rawRecords.map((record: any) => {
        // Remove any empty rows
        if (!record.userId && !record.amount) return null

        // Validate required fields
        const requiredFields = ['userId', 'cooperativeId', 'amount', 'contributionDate', 'paymentMethod', 'status']
        const missingFields = requiredFields.filter(field => !record[field])
        if (missingFields.length > 0) {
          throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
        }

        // Validate amount
        const amount = parseFloat(record.amount)
        if (isNaN(amount) || amount <= 0) {
          throw new Error(`Invalid amount: ${record.amount}`)
        }

        // Validate dates
        const validateDate = (dateStr: string) => {
          const date = new Date(dateStr)
          return !isNaN(date.getTime())
        }

        if (!validateDate(record.contributionDate)) {
          throw new Error(`Invalid contribution date: ${record.contributionDate}`)
        }

        if (record.approvedAt && !validateDate(record.approvedAt)) {
          throw new Error(`Invalid approval date: ${record.approvedAt}`)
        }

        // Format the record for import
        return {
          userId: parseInt(record.userId),
          cooperativeId: parseInt(record.cooperativeId),
          amount: amount,
          contributionDate: new Date(record.contributionDate).toISOString(),
          paymentMethod: record.paymentMethod,
          status: record.status,
          notes: record.notes || '',
          approvedById: record.approvedById ? parseInt(record.approvedById) : null,
          approvedAt: record.approvedAt ? new Date(record.approvedAt).toISOString() : null,
          referenceNumber: record.referenceNumber || '',
          transactionType: record.transactionType || ''
        }
      }).filter(Boolean) // Remove null entries

      if (processedRecords.length === 0) {
        toast({
          variant: "destructive",
          title: "No Valid Records",
          description: "The file does not contain any valid contribution records.",
        })
        return
      }

      // Send records to the API
      const response = await axios.post('/api/contributions/import-export', { 
        records: processedRecords,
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
          description: error instanceof Error ? error.message : "There was an error importing the data. Please check the file format and try again.",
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