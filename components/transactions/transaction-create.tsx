"use client"

import { useState } from "react"
import { ArrowDownRight, ArrowUpRight, Check, CreditCard, Loader2, Tag, Wallet, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TransactionCreate({ isOpen, onClose }) {
  const { toast } = useToast()
  const [transactionType, setTransactionType] = useState("contribution")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [reference, setReference] = useState(`REF-${Math.floor(Math.random() * 1000000)}`)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState("manual")

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate submission process
    setTimeout(() => {
      setIsSubmitting(false)
      onClose()

      toast({
        title: "Transaction created",
        description: `${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)} of ₦${Number.parseFloat(amount).toFixed(2)} has been recorded`,
      })

      // Reset form
      setTransactionType("contribution")
      setAmount("")
      setDescription("")
      setCategory("")
      setPaymentMethod("")
      setReference(`REF-${Math.floor(Math.random() * 1000000)}`)
    }, 1500)
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "contribution":
        return <Wallet className="h-5 w-5 text-blue-500" />
      case "loan_repayment":
        return <ArrowUpRight className="h-5 w-5 text-red-500" />
      case "loan_disbursement":
        return <ArrowDownRight className="h-5 w-5 text-green-500" />
      case "withdrawal":
        return <ArrowUpRight className="h-5 w-5 text-red-500" />
      case "deposit":
        return <ArrowDownRight className="h-5 w-5 text-green-500" />
      case "fee":
        return <Tag className="h-5 w-5 text-orange-500" />
      case "interest":
        return <CreditCard className="h-5 w-5 text-purple-500" />
      default:
        return null
    }
  }

  const getCategoryOptions = () => {
    switch (transactionType) {
      case "contribution":
        return ["monthly", "emergency", "special", "goal"]
      case "loan_repayment":
      case "loan_disbursement":
        return ["personal", "business", "emergency", "education"]
      case "withdrawal":
      case "deposit":
        return ["savings", "investment", "dividend"]
      case "fee":
        return ["service", "late_payment", "processing"]
      case "interest":
        return ["savings", "loan"]
      default:
        return []
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Transaction</DialogTitle>
          <DialogDescription>Record a new financial transaction in the system</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="manual" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="manual">Manual Entry</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="mt-0">
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Transaction Type</Label>
                  <RadioGroup
                    defaultValue="contribution"
                    value={transactionType}
                    onValueChange={setTransactionType}
                    className="grid grid-cols-2 gap-2"
                  >
                    {[
                      { value: "contribution", label: "Contribution" },
                      { value: "loan_repayment", label: "Loan Repayment" },
                      { value: "loan_disbursement", label: "Loan Disbursement" },
                      { value: "withdrawal", label: "Withdrawal" },
                      { value: "deposit", label: "Deposit" },
                      { value: "fee", label: "Fee" },
                      { value: "interest", label: "Interest" },
                    ].map((type) => (
                      <div key={type.value} className="flex items-center space-x-2">
                        <RadioGroupItem value={type.value} id={type.value} />
                        <Label htmlFor={type.value} className="font-normal flex items-center gap-1">
                          {getTypeIcon(type.value)}
                          <span>{type.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="amount">Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    min="0"
                    step="0.01"
                    className="bg-gray-50 dark:bg-gray-800 border-0"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger id="category" className="bg-gray-50 dark:bg-gray-800 border-0">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {getCategoryOptions().map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1).replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="payment-method">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                    <SelectTrigger id="payment-method" className="bg-gray-50 dark:bg-gray-800 border-0">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="mobile_money">Mobile Money</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Card Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="reference">Reference Number</Label>
                  <Input
                    id="reference"
                    placeholder="Enter reference number"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="bg-gray-50 dark:bg-gray-800 border-0"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Enter transaction description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-gray-50 dark:bg-gray-800 border-0"
                  />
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
                  type="submit"
                  disabled={isSubmitting || !amount || !category || !paymentMethod}
                  className="gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Create Transaction
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="bulk" className="mt-0">
            <div className="grid gap-4 py-4">
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <div className="mx-auto flex flex-col items-center justify-center gap-1">
                  <div className="rounded-full bg-muted p-2.5">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold">Upload transaction file</h3>
                  <p className="text-xs text-muted-foreground">Drag and drop your CSV or Excel file here</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Browse Files
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium">Template Files</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="justify-start">
                    <FileText className="mr-2 h-4 w-4" />
                    Download CSV Template
                  </Button>
                  <Button variant="outline" size="sm" className="justify-start">
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Download Excel Template
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-medium">Instructions</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-4">
                  <li>File must contain headers matching the template</li>
                  <li>All amounts should be in Nigerian Naira (₦)</li>
                  <li>Dates should be in YYYY-MM-DD format</li>
                  <li>Maximum 500 transactions per upload</li>
                </ul>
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
                disabled={true}
                className="gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Transactions
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function Upload(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  )
}

function FileText(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  )
}

function FileSpreadsheet(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <path d="M8 13h2" />
      <path d="M8 17h2" />
      <path d="M14 13h2" />
      <path d="M14 17h2" />
    </svg>
  )
}

