"use client"

import { useState } from "react"
import { Calendar, Filter, X, Search, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"

// Mock data - would be replaced with real API calls
const mockGroups = [
  { id: "all", name: "All Groups" },
  { id: "group1", name: "Savings Group Alpha" },
  { id: "group2", name: "Investment Club Beta" },
  { id: "group3", name: "Loan Circle Gamma" },
  { id: "group4", name: "Emergency Fund Delta" },
]

const mockCategories = {
  all: [
    { id: "all", name: "All Categories" },
    { id: "loan", name: "Loan Payments" },
    { id: "contribution", name: "Monthly Contributions" },
    { id: "fee", name: "Service Fees" },
    { id: "interest", name: "Interest Payments" },
    { id: "dividend", name: "Dividends" },
  ],
  in: [
    { id: "all", name: "All Categories" },
    { id: "loan", name: "Loan Repayments" },
    { id: "contribution", name: "Monthly Contributions" },
    { id: "fee", name: "Service Fees" },
    { id: "interest", name: "Interest Income" },
    { id: "deposit", name: "Deposits" },
  ],
  out: [
    { id: "all", name: "All Categories" },
    { id: "loan", name: "Loan Disbursements" },
    { id: "withdrawal", name: "Withdrawals" },
    { id: "expense", name: "Operational Expenses" },
    { id: "dividend", name: "Dividend Payments" },
    { id: "refund", name: "Refunds" },
  ],
}

const mockStatuses = [
  { id: "all", name: "All Statuses" },
  { id: "completed", name: "Completed" },
  { id: "pending", name: "Pending" },
  { id: "failed", name: "Failed" },
  { id: "refunded", name: "Refunded" },
]

const mockGateways = [
  { id: "all", name: "All Gateways" },
  { id: "paystack", name: "Paystack" },
  { id: "flutterwave", name: "Flutterwave" },
  { id: "stripe", name: "Stripe" },
  { id: "bank", name: "Bank Transfer" },
  { id: "cash", name: "Cash" },
]

const mockCurrencies = [
  { id: "NGN", name: "Nigerian Naira (₦)" },
  { id: "USD", name: "US Dollar ($)" },
  { id: "EUR", name: "Euro (€)" },
  { id: "GBP", name: "British Pound (£)" },
]

export function PaymentFilters({ filters, onFilterChange, activeTab }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [fromDate, setFromDate] = useState(filters.dateRange.from)
  const [toDate, setToDate] = useState(filters.dateRange.to)
  const [tempFilters, setTempFilters] = useState(filters)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false)
  const [amountRange, setAmountRange] = useState([0, 100000])

  const categories =
    activeTab === "in" ? mockCategories.in : activeTab === "out" ? mockCategories.out : mockCategories.all

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
    // Implement search logic here
  }

  const handleDateRangeChange = () => {
    onFilterChange({
      dateRange: {
        from: fromDate,
        to: toDate,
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
    onFilterChange(tempFilters)
  }

  const clearFilters = () => {
    const resetFilters = {
      dateRange: { from: null, to: null },
      group: "all",
      category: "all",
      status: "all",
      gateway: "all",
      currency: "NGN",
    }
    setTempFilters(resetFilters)
    onFilterChange(resetFilters)
    setFromDate(null)
    setToDate(null)
    setAmountRange([0, 100000])
  }

  const getActiveFilterCount = () => {
    let count = 0
    if (filters.group !== "all") count++
    if (filters.category !== "all") count++
    if (filters.status !== "all") count++
    if (filters.gateway !== "all") count++
    if (filters.dateRange.from || filters.dateRange.to) count++
    if (filters.currency !== "NGN") count++
    return count
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2 items-center">
      <div className="relative w-full sm:w-64">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-muted-foreground" />
        </div>
        <Input
          placeholder="Search payments..."
          value={searchTerm}
          onChange={handleSearch}
          className="pl-10 bg-gray-50 dark:bg-gray-800 border-0 focus-visible:ring-2 focus-visible:ring-offset-0"
        />
      </div>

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
            <SheetTitle>Advanced Filters</SheetTitle>
            <SheetDescription>Narrow down payments by applying precise filters</SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4 overflow-y-auto max-h-[calc(100vh-200px)]">
            <div className="grid gap-2">
              <Label htmlFor="group">Group</Label>
              <Select value={tempFilters.group} onValueChange={(value) => handleTempFilterChange("group", value)}>
                <SelectTrigger id="group" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                  {mockGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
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
                  {categories.map((category) => (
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
                  {mockStatuses.map((status) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="gateway">Payment Gateway</Label>
              <Select value={tempFilters.gateway} onValueChange={(value) => handleTempFilterChange("gateway", value)}>
                <SelectTrigger id="gateway" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select gateway" />
                </SelectTrigger>
                <SelectContent>
                  {mockGateways.map((gateway) => (
                    <SelectItem key={gateway.id} value={gateway.id}>
                      {gateway.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={tempFilters.currency} onValueChange={(value) => handleTempFilterChange("currency", value)}>
                <SelectTrigger id="currency" className="bg-gray-50 dark:bg-gray-800 border-0">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {mockCurrencies.map((currency) => (
                    <SelectItem key={currency.id} value={currency.id}>
                      {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen} className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Advanced Options</h4>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-9 p-0">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${isAdvancedOpen ? "transform rotate-180" : ""}`}
                    />
                    <span className="sr-only">Toggle</span>
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="space-y-4">
                <div className="grid gap-2">
                  <div className="flex justify-between items-center">
                    <Label>Amount Range</Label>
                    <div className="text-sm">
                      ₦{amountRange[0].toLocaleString()} - ₦{amountRange[1].toLocaleString()}
                    </div>
                  </div>
                  <Slider
                    defaultValue={amountRange}
                    max={100000}
                    step={1000}
                    value={amountRange}
                    onValueChange={setAmountRange}
                    className="mt-2"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="paymentMethod">Payment Method Type</Label>
                  <Select defaultValue="all">
                    <SelectTrigger id="paymentMethod" className="bg-gray-50 dark:bg-gray-800 border-0">
                      <SelectValue placeholder="Select method type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Methods</SelectItem>
                      <SelectItem value="card">Card Payments</SelectItem>
                      <SelectItem value="bank">Bank Transfers</SelectItem>
                      <SelectItem value="mobile">Mobile Money</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="sortBy">Sort By</Label>
                  <Select defaultValue="date-desc">
                    <SelectTrigger id="sortBy" className="bg-gray-50 dark:bg-gray-800 border-0">
                      <SelectValue placeholder="Select sort order" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date-desc">Date (Newest First)</SelectItem>
                      <SelectItem value="date-asc">Date (Oldest First)</SelectItem>
                      <SelectItem value="amount-desc">Amount (Highest First)</SelectItem>
                      <SelectItem value="amount-asc">Amount (Lowest First)</SelectItem>
                      <SelectItem value="status">Status</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CollapsibleContent>
            </Collapsible>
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

