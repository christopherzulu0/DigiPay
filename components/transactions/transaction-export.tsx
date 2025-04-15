"use client"

import { useState } from "react"
import { Download, FileText, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { DatePicker } from "@/components/ui/date-picker"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export function TransactionExport({ isOpen, onClose }) {
  const { toast } = useToast()
  const [exportFormat, setExportFormat] = useState("csv")
  const [dateRange, setDateRange] = useState({ from: null, to: null })
  const [isExporting, setIsExporting] = useState(false)
  const [selectedFields, setSelectedFields] = useState(["id", "date", "amount", "type", "status", "reference"])

  const handleFieldToggle = (field) => {
    if (selectedFields.includes(field)) {
      setSelectedFields(selectedFields.filter((f) => f !== field))
    } else {
      setSelectedFields([...selectedFields, field])
    }
  }

  const handleExport = () => {
    setIsExporting(true)

    // Simulate export process
    setTimeout(() => {
      setIsExporting(false)
      onClose()

      toast({
        title: "Export successful",
        description: `Transactions exported as ${exportFormat.toUpperCase()}`,
      })
    }, 1500)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Transactions</DialogTitle>
          <DialogDescription>Export your transaction data in various formats</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Export Format</Label>
            <RadioGroup
              defaultValue="csv"
              value={exportFormat}
              onValueChange={setExportFormat}
              className="flex flex-col space-y-1"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="font-normal">
                  CSV (Comma Separated Values)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="font-normal">
                  Excel Spreadsheet
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="font-normal">
                  PDF Document
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="font-normal">
                  JSON (for developers)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid gap-2">
            <Label>Date Range</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-1.5">
                <Label htmlFor="from" className="text-xs text-muted-foreground">
                  From
                </Label>
                <DatePicker
                  date={dateRange.from}
                  onDateChange={(date) => setDateRange({ ...dateRange, from: date })}
                  placeholder="Start date"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="to" className="text-xs text-muted-foreground">
                  To
                </Label>
                <DatePicker
                  date={dateRange.to}
                  onDateChange={(date) => setDateRange({ ...dateRange, to: date })}
                  placeholder="End date"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Fields to Include</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "id", label: "Transaction ID" },
                { id: "date", label: "Date & Time" },
                { id: "amount", label: "Amount" },
                { id: "type", label: "Transaction Type" },
                { id: "category", label: "Category" },
                { id: "status", label: "Status" },
                { id: "reference", label: "Reference Number" },
                { id: "description", label: "Description" },
                { id: "payment_method", label: "Payment Method" },
                { id: "user", label: "User Information" },
                { id: "metadata", label: "Additional Metadata" },
                { id: "fees", label: "Fees & Charges" },
              ].map((field) => (
                <div key={field.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={field.id}
                    checked={selectedFields.includes(field.id)}
                    onCheckedChange={() => handleFieldToggle(field.id)}
                  />
                  <Label htmlFor={field.id} className="text-sm font-normal">
                    {field.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter className="sm:justify-between">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleExport}
            disabled={isExporting || selectedFields.length === 0}
            className="gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
          >
            {isExporting ? (
              <>
                <FileText className="mr-2 h-4 w-4 animate-pulse" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Export Transactions
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

