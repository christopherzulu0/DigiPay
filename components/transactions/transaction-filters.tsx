"use client"

import { useState } from "react"
import { Calendar, Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { DatePicker } from "@/components/ui/date-picker"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"

// Mock data - would be replaced with real API calls
const transactionTypes = [
  { id: "all", name: "All Types" },
  { id: "contribution", name: "Contribution" },
  { id: "loan_repayment", name: "Loan Repayment" },
  { id: "loan_disbursement", name: "Loan Disbursement" },
  { id: "withdrawal", name: "Withdrawal" },
  { id: "deposit", name: "Deposit" },
  { id: "fee", name: "Fee" },
  { id: "interest", name: "Interest" },
]

const transactionCategories = [
  { id: "all", name: "All Categories" },
  { id: "monthly", name: "Monthly" },
  { id: "emergency", name: "Emergency" },
  { id: "special", name: "Special" },
  { id: "goal", name: "Goal" },
  { id: "personal", name: "Personal" },
  { id: "business", name: "Business" },
  { id: "education", name: "Education" },
  { id: "savings", name: "Savings" },
  { id: "investment", name: "Investment" },
  { id: "dividend", name: "Dividend" },
  { id: "service", name: "Service" },
  { id: "late_payment", name: "Late Payment" },
  { id: "processing", name: "Processing" },
]

const transactionStatuses = [
  { id: "all", name: "All Statuses" },
  { id: "completed", name: "Completed" },
  { id: "pending", name: "Pending" },
  { id: "failed", name: "Failed" },
]

export function TransactionFilters({ filters, onFilterChange }) {
  const [fromDate, setFromDate] = useState<Date | null>(null)
  const [toDate, setToDate] = useState<Date | null>(null)
  const [tempFilters, setTempFilters] = useState(filters)
  const [amountRange, setAmountRange] = useState([filters.amount.min, filters.amount.max])

  const handleDateRangeChange = () => {
    onFilterChange({
      dateRange: {
        from: null,
        to: null,
      },
    })
  }

  const handleTempFilterChange = (key, value) => {
    setTempFilters({
      ...tempFilters,
      [key]: value,
    })
  }

  const applyFilters = () => {
    onFilterChange({
      ...tempFilters,
      amount: {
        min: amountRange[0],
        max: amountRange[1],
      },
    })
  }

  const clearFilters = () => {
    const resetFilters = {
      dateRange: { from: null, to: null },
      category: "all",
      type: "all",
      status: "all",
      amount: { min: 0, max: 1000000 },
      search: "",
    }
    setTempFilters(resetFilters)
    onFilterChange(resetFilters)
    setFromDate(null)
    setToDate(null)
    setAmountRange([0, 1000000])
  }

  const getActiveFilterCount = () => {
    let count = 0
    if (filters.type !== "all") count++
    if (filters.category !== "all") count++
    if (filters.status !== "all") count++
    if (filters.dateRange.from || filters.dateRange.to) count++
    if (filters.amount.min > 0 || filters.amount.max < 1000000) count++
    return count
  }

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1 border-dashed">
            <Calendar className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Date Range</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-4" align="end">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                  <Label htmlFor="from">From</Label>
                  <DatePicker date={fromDate} onDateChange={setFromDate} placeholder="Start date" />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="to">To</Label>
                  <DatePicker date={toDate} onDateChange={setToDate} placeholder="End date" />
                </div>
              </div>
            </div>
            <Button
              onClick={handleDateRangeChange}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
            >
              Apply Date Range
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-1 relative border-dashed">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters</span>
            {getActiveFilterCount() > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300"
              >
                {getActiveFilterCount()}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Transaction Filters</SheetTitle>
            <SheetDescription>Narrow down transactions by applying precise filters</SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4 overflow-y-auto max-h-[calc(100vh-200px)]">
            <div className="grid gap-2">
              <Label htmlFor="type">Transaction Type</Label>
              <Select value={tempFilters.type} onValueChange={(value) => handleTempFilterChange("type", value)}>
                <SelectTrigger id="type" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {transactionTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select value={tempFilters.category} onValueChange={(value) => handleTempFilterChange("category", value)}>
                <SelectTrigger id="category" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {transactionCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={tempFilters.status} onValueChange={(value) => handleTempFilterChange("status", value)}>
                <SelectTrigger id="status" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {transactionStatuses.map((status) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <div className="flex justify-between items-center">
                <Label>Amount Range (₦)</Label>
                <div className="text-sm">
                  ₦{amountRange[0].toLocaleString()} - ₦{amountRange[1].toLocaleString()}
                </div>
              </div>
              <Slider
                defaultValue={amountRange}
                max={1000000}
                step={1000}
                value={amountRange}
                onValueChange={setAmountRange}
                className="mt-2"
              />
            </div>
          </div>
          <SheetFooter className="flex flex-row justify-between sm:justify-between">
            <Button variant="outline" onClick={clearFilters} className="gap-1">
              <X className="h-4 w-4" />
              Clear All
            </Button>
            <SheetClose asChild>
              <Button
                onClick={applyFilters}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
              >
                Apply Filters
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

