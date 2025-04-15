"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { DatePicker } from "@/components/ui/date-picker"
import { toast } from "sonner"
import { Loader2, X } from "lucide-react"

export function MembersFilters() {
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState({
    status: "",
    role: "",
    kycStatus: "",
    joinDateFrom: null as Date | null,
    joinDateTo: null as Date | null,
    lastActiveFrom: null as Date | null,
    lastActiveTo: null as Date | null,
    hasContributions: false,
    hasLoans: false,
    country: "",
  })

  const handleApplyFilters = () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      toast.success("Filters applied successfully")
      setIsLoading(false)
    }, 1000)
  }

  const handleResetFilters = () => {
    setFilters({
      status: "",
      role: "",
      kycStatus: "",
      joinDateFrom: null,
      joinDateTo: null,
      lastActiveFrom: null,
      lastActiveTo: null,
      hasContributions: false,
      hasLoans: false,
      country: "",
    })
    toast.success("Filters reset")
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-2">
        <Label htmlFor="status">Member Status</Label>
        <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
          <SelectTrigger id="status">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="BANNED">Banned</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">Member Role</Label>
        <Select value={filters.role} onValueChange={(value) => setFilters({ ...filters, role: value })}>
          <SelectTrigger id="role">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="support">Support</SelectItem>
            <SelectItem value="moderator">Moderator</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="kycStatus">KYC Status</Label>
        <Select value={filters.kycStatus} onValueChange={(value) => setFilters({ ...filters, kycStatus: value })}>
          <SelectTrigger id="kycStatus">
            <SelectValue placeholder="Select KYC status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All KYC Statuses</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="unverified">Unverified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>
        <Select value={filters.country} onValueChange={(value) => setFilters({ ...filters, country: value })}>
          <SelectTrigger id="country">
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            <SelectItem value="us">United States</SelectItem>
            <SelectItem value="ca">Canada</SelectItem>
            <SelectItem value="uk">United Kingdom</SelectItem>
            <SelectItem value="au">Australia</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Join Date Range</Label>
        <div className="grid grid-cols-2 gap-2">
          <DatePicker
            placeholder="From"
            date={filters.joinDateFrom}
            onDateChange={(date) => setFilters({ ...filters, joinDateFrom: date })}
          />
          <DatePicker
            placeholder="To"
            date={filters.joinDateTo}
            onDateChange={(date) => setFilters({ ...filters, joinDateTo: date })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Last Active Range</Label>
        <div className="grid grid-cols-2 gap-2">
          <DatePicker
            placeholder="From"
            date={filters.lastActiveFrom}
            onDateChange={(date) => setFilters({ ...filters, lastActiveFrom: date })}
          />
          <DatePicker
            placeholder="To"
            date={filters.lastActiveTo}
            onDateChange={(date) => setFilters({ ...filters, lastActiveTo: date })}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hasContributions"
            checked={filters.hasContributions}
            onCheckedChange={(checked) => setFilters({ ...filters, hasContributions: checked as boolean })}
          />
          <Label htmlFor="hasContributions">Has Contributions</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hasLoans"
            checked={filters.hasLoans}
            onCheckedChange={(checked) => setFilters({ ...filters, hasLoans: checked as boolean })}
          />
          <Label htmlFor="hasLoans">Has Active Loans</Label>
        </div>
      </div>

      <div className="flex items-end space-x-2">
        <Button onClick={handleApplyFilters} disabled={isLoading} className="flex-1">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Applying...
            </>
          ) : (
            <>Apply Filters</>
          )}
        </Button>
        <Button variant="outline" onClick={handleResetFilters} className="flex-1">
          <X className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </div>
    </div>
  )
}

