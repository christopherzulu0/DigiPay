"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Filter,
  MoreHorizontal,
  Receipt,
  RefreshCw,
  Search,
  Tag,
  Wallet,
  Loader2,
} from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DataPagination } from "@/components/ui/data-pagination"
import { TransactionDetails } from "@/components/transactions/transaction-details"
import { EmptyState } from "@/components/transactions/empty-state"
import { formatCurrency } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface Transaction {
  id: string
  transactionDate: string
  amount: number
  status: string
  transactionType: {
    name: string
  }
  cooperative: {
    name: string
  } | null
  cooperativeMember: {
    name: string
  } | null
}

interface TransactionsListProps {
  activeTab: string
  filters: {
    dateRange: { from: null; to: null }
    category: string
    type: string
    status: string
    amount: { min: number; max: number }
    search: string
  }
}

export function TransactionsList({ activeTab, filters }: TransactionsListProps) {
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = async () => {
    try {
    setIsLoading(true)
      setError(null)
      console.log('Fetching transactions...')
      
      const response = await fetch('/api/transactions')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.details || 'Failed to fetch transactions')
      }

      console.log(`Received ${data.transactions.length} transactions`)
      setTransactions(data.transactions)
    } catch (error) {
      console.error('Error fetching transactions:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch transactions'
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [toast])

  const filteredTransactions = transactions.filter(tx => {
    // Apply filters
    if (filters.status !== 'all' && tx.status !== filters.status) return false
    if (filters.type !== 'all' && tx.transactionType.name !== filters.type) return false
    
    // Search filter - check both cooperative name and transaction type
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      const cooperativeName = tx.cooperative?.name?.toLowerCase() || ''
      const transactionType = tx.transactionType.name.toLowerCase()
      const memberName = tx.cooperativeMember?.name?.toLowerCase() || ''
      
      if (!cooperativeName.includes(searchLower) && 
          !transactionType.includes(searchLower) && 
          !memberName.includes(searchLower)) {
        return false
      }
    }
    
    // Amount filter
    if (tx.amount < filters.amount.min || tx.amount > filters.amount.max) return false
    
    return true
  })

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  const handleExport = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/transactions/export')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast({
        title: "Success",
        description: "Transactions exported successfully",
      })
    } catch (error) {
      console.error('Error exporting transactions:', error)
      toast({
        title: "Error",
        description: "Failed to export transactions",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-300">
            Completed
          </Badge>
        )
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="text-yellow-600 border-yellow-600 hover:bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300"
          >
            Pending
          </Badge>
        )
      case "FAILED":
        return (
          <Badge
            variant="destructive"
            className="bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900 dark:text-red-300"
          >
            Failed
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "contribution":
        return <Wallet className="h-4 w-4 text-blue-500" />
      case "loan_repayment":
        return <ArrowUp className="h-4 w-4 text-red-500" />
      case "loan_disbursement":
        return <ArrowDown className="h-4 w-4 text-green-500" />
      case "withdrawal":
        return <ArrowUp className="h-4 w-4 text-red-500" />
      case "deposit":
        return <ArrowDown className="h-4 w-4 text-green-500" />
      case "fee":
        return <Tag className="h-4 w-4 text-orange-500" />
      case "interest":
        return <CreditCard className="h-4 w-4 text-purple-500" />
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />
    }
  }

  const getTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      contribution: "Contribution",
      loan_repayment: "Loan Repayment",
      loan_disbursement: "Loan Disbursement",
      withdrawal: "Withdrawal",
      deposit: "Deposit",
      fee: "Fee",
      interest: "Interest",
    }
    return labels[type] || type
  }

  const getCategoryLabel = (category: string): string => {
    return category.charAt(0).toUpperCase() + category.slice(1).replace("_", " ")
  }

  const renderSkeletonRows = () => {
    return Array(10)
      .fill(0)
      .map((_, index) => (
        <TableRow key={`skeleton-${index}`}>
          <TableCell>
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-6 w-20 rounded-full" />
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="h-8 w-8 rounded-full ml-auto" />
          </TableCell>
        </TableRow>
      ))
  }

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between p-4 border-b">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search transactions..."
            className="pl-8 bg-background"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden md:flex">
            <Filter className="mr-2 h-4 w-4" />
            Advanced Filters
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="hidden md:flex"
            onClick={handleExport}
            disabled={isLoading}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsLoading(true)
              fetchTransactions()
            }}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 animate-spin text-primary" />
              <span>Loading transactions...</span>
            </div>
          </div>
        )}

        <div className="rounded-md">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                renderSkeletonRows()
              ) : filteredTransactions.length > 0 ? (
                <AnimatePresence initial={false}>
                  {filteredTransactions.map((transaction, index) => (
                    <motion.tr
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.03 }}
                      className="group hover:bg-muted/50 cursor-pointer"
                      onClick={() => setSelectedTransaction(transaction)}
                    >
                      <TableCell className="font-medium">{transaction.id}</TableCell>
                      <TableCell>{new Date(transaction.transactionDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex-shrink-0 rounded-full p-1 bg-muted">{getTypeIcon(transaction.transactionType.name)}</div>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium truncate max-w-[200px]">
                              {transaction.transactionType.name}
                            </span>
                            {/* <span className="text-xs text-muted-foreground">{transaction.cooperative?.name}</span> */}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell
                        className={`font-medium ${transaction.amount >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                      >
                        {transaction.amount >= 0 ? "+" : ""}{formatCurrency(transaction.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{getTypeLabel(transaction.transactionType.name)}</span>
                          {/* <span className="text-xs text-muted-foreground">
                            {getCategoryLabel(transaction.transactionType.name)}
                          </span> */}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell className="text-right">
                            <Button
                              variant="ghost"
                          size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                            setSelectedTransaction(transaction)
                            setIsDetailsOpen(true)
                          }}
                        >
                          View
                        </Button>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <TableRow>
                  <TableCell colSpan={7}>
                    <EmptyState
                      title="No transactions found"
                      description="Try adjusting your filters or search terms"
                      icon={<Search className="h-10 w-10 text-muted-foreground" />}
                      action={() => {
                        setSearchTerm("")
                        // Reset other filters if needed
                      }}
                      actionLabel="Clear Filters"
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
        <DataPagination
          currentPage={1}
          totalPages={Math.ceil(transactions.length / 10)}
          onPageChange={(newPage) => {
            // Implement pagination logic here
          }}
          onPageSizeChange={(newSize) => {
            // Implement page size change logic here
          }}
          pageSize={10}
        />
      </div>

      {selectedTransaction && (
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent>
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium">Transaction ID</h4>
                <p className="text-sm text-muted-foreground">{selectedTransaction.id}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Date</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedTransaction.transactionDate).toLocaleString()}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Amount</h4>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(selectedTransaction.amount)}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Status</h4>
                <div className="mt-1">{getStatusBadge(selectedTransaction.status)}</div>
              </div>
              <div>
                <h4 className="text-sm font-medium">Type</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedTransaction.transactionType.name}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Cooperative</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedTransaction.cooperative?.name || 'N/A'}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium">Member</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedTransaction.cooperativeMember?.name || 'N/A'}
                </p>
              </div>
            </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}
    </div>
  )
}

