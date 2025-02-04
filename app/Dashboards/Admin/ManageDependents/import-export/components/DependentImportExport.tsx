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

export function DependentImportExport() {
  const { toast } = useToast()
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importErrors, setImportErrors] = useState<string[]>([])

  // Fetch template data for export
  const { data: templateData } = useQuery({
    queryKey: ['dependent-template'],
    queryFn: async () => {
      const response = await axios.get('/api/dependents/import-export')
      return response.data
    }
  })

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      setIsExporting(true)
      
      // Fetch the data
      const response = await axios.get('/api/dependents/import-export')
      const data = response.data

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
        a.download = `dependents_export_${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } else {
        // Convert to XLSX
        const ws = XLSX.utils.json_to_sheet(data)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Dependents')
        XLSX.writeFile(wb, `dependents_export_${new Date().toISOString().split('T')[0]}.xlsx`)
      }

      toast({
        title: "Export Successful",
        description: `Dependents data has been exported as ${format.toUpperCase()}`,
      })
    } catch (error) {
      console.error('Export error:', error)
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "There was an error exporting the data. Please try again.",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setIsImporting(true)
      setImportErrors([])

      const fileReader = new FileReader()
      fileReader.onload = async (e) => {
        const data = e.target?.result

        let records: any[] = []
        
        if (file.name.endsWith('.csv')) {
          // Parse CSV
          const text = data as string
          const rows = text.split('\n')
          const headers = rows[0].split(',')
          records = rows.slice(1).map(row => {
            const values = row.split(',')
            return headers.reduce((obj, header, index) => {
              obj[header.trim()] = values[index]?.trim()
              return obj
            }, {} as any)
          })
        } else if (file.name.endsWith('.xlsx')) {
          // Parse XLSX
          const workbook = XLSX.read(data, { type: 'binary' })
          const sheetName = workbook.SheetNames[0]
          records = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
        }

        try {
          const response = await axios.post('/api/dependents/import-export', { records })
          const result: ImportResult = response.data

          if (result.success) {
            toast({
              title: "Import Successful",
              description: `Successfully imported ${result.results.successful} records. ${result.results.failed} records failed.`,
            })

            // Show errors if any
            const errors = result.results.details
              .filter(detail => !detail.success)
              .map(detail => `Row ${detail.record.dependentMemberId}: ${detail.error}`)
            
            if (errors.length > 0) {
              setImportErrors(errors)
            }
          }
        } catch (error) {
          console.error('Import error:', error)
          toast({
            variant: "destructive",
            title: "Import Failed",
            description: "There was an error importing the data. Please check the file format and try again.",
          })
        }
      }

      if (file.name.endsWith('.csv')) {
        fileReader.readAsText(file)
      } else if (file.name.endsWith('.xlsx')) {
        fileReader.readAsBinaryString(file)
      }
    } catch (error) {
      console.error('File reading error:', error)
      toast({
        variant: "destructive",
        title: "Import Failed",
        description: "There was an error reading the file. Please try again.",
      })
    } finally {
      setIsImporting(false)
      // Reset the input
      event.target.value = ''
    }
  }

  const downloadTemplate = (format: 'csv' | 'xlsx') => {
    try {
      const template = [
        {
          dependentMemberId: 'DEP001',
          firstName: 'John',
          lastName: 'Doe',
          nrcPassportBirthRecordNumber: 'NRC123456',
          relationship: 'Child',
          residentialAddress: '123 Main St',
          gender: 'Male',
          dob: '2000-01-01',
          primaryContact: '+1234567890',
          email: 'john.doe@example.com',
          memberMemberId: 'MEM001'
        }
      ]

      if (format === 'csv') {
        const headers = Object.keys(template[0]).join(',')
        const rows = template.map(row => Object.values(row).join(','))
        const csv = [headers, ...rows].join('\n')
        
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'dependent_import_template.csv'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } else {
        const ws = XLSX.utils.json_to_sheet(template)
        const wb = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(wb, ws, 'Template')
        XLSX.writeFile(wb, 'dependent_import_template.xlsx')
      }

      toast({
        title: "Template Downloaded",
        description: `Template has been downloaded as ${format.toUpperCase()}`,
      })
    } catch (error) {
      console.error('Template download error:', error)
      toast({
        variant: "destructive",
        title: "Download Failed",
        description: "There was an error downloading the template. Please try again.",
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Import/Export Dependents</CardTitle>
          <CardDescription>
            Import or export dependent data in CSV or Excel format
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Export Section */}
          <div className="space-y-4">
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
          </div>

          {/* Import Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Import Data</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => downloadTemplate('csv')}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV Template
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadTemplate('xlsx')}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Excel Template
                </Button>
              </div>
              
              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleImport}
                  disabled={isImporting}
                  className="max-w-sm"
                />
                {isImporting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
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