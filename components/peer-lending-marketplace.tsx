"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useUser } from "@clerk/nextjs"


type LoanListing = {
  id: number
  borrower: string
  amount: number
  term: number
  interestRate: number
}

const initialListings: LoanListing[] = [
  { id: 1, borrower: "Alice", amount: 1000, term: 6, interestRate: 5 },
  { id: 2, borrower: "Bob", amount: 2000, term: 12, interestRate: 6 },
  { id: 3, borrower: "Charlie", amount: 1500, term: 9, interestRate: 5.5 },
]

export function PeerLendingMarketplace() {
  const [listings, setListings] = useState<LoanListing[]>(initialListings)
  const [newListing, setNewListing] = useState<Omit<LoanListing, "id" | "borrower">>({
    amount: 0,
    term: 0,
    interestRate: 0,
  })
  const { user } = useUser()

  const handleNewListingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setNewListing((prev) => ({ ...prev, [name]: Number(value) }))
  }

  const handleCreateListing = () => {
    const id = Math.max(...listings.map((l) => l.id)) + 1
    const newListingWithId = { ...newListing, id, borrower: "You" }
    setListings((prev) => [...prev, newListingWithId])
    setNewListing({ amount: 0, term: 0, interestRate: 0 })
  }

  const isAdmin = user.role === "ADMIN" || user.role === "GROUP_ADMIN"

  return (
    <Card>
      <CardHeader>
        <CardTitle>Peer-to-Peer Lending Marketplace</CardTitle>
        <CardDescription>Browse loan listings or create your own</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Borrower</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Term (months)</TableHead>
              <TableHead>Interest Rate</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listings.map((listing) => (
              <TableRow key={listing.id}>
                <TableCell>{listing.borrower}</TableCell>
                <TableCell>${listing.amount}</TableCell>
                <TableCell>{listing.term}</TableCell>
                <TableCell>{listing.interestRate}%</TableCell>
                <TableCell>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline">Lend</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Lend to {listing.borrower}</DialogTitle>
                        <DialogDescription>Enter the amount you want to lend</DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="lendAmount" className="text-right">
                            Amount
                          </Label>
                          <Input id="lendAmount" type="number" className="col-span-3" max={listing.amount} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit">Confirm Lending</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {isAdmin && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2">Create New Listing</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  value={newListing.amount}
                  onChange={handleNewListingChange}
                />
              </div>
              <div>
                <Label htmlFor="term">Term (months)</Label>
                <Input id="term" name="term" type="number" value={newListing.term} onChange={handleNewListingChange} />
              </div>
              <div>
                <Label htmlFor="interestRate">Interest Rate (%)</Label>
                <Input
                  id="interestRate"
                  name="interestRate"
                  type="number"
                  step="0.1"
                  value={newListing.interestRate}
                  onChange={handleNewListingChange}
                />
              </div>
            </div>
            <Button className="mt-4" onClick={handleCreateListing}>
              Create Listing
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

