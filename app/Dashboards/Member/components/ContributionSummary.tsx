"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query"
import axios from "axios"
import { format, isValid, addMonths } from "date-fns"
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  DollarSign,
  Download,
  LineChart,
  PiggyBank,
  Plus,
  Wallet,
  Calendar,
  Clock,
  Filter,
  MoreHorizontal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

// Type definitions
interface Contribution {
  id: string
  amount: number
  status: string
  nextPaymentAmount?: number
  nextPaymentDate?: string
  contributionDate: string | Date
  paymentMethod?: string
  category?: string
  accountTransaction?: {
    referenceNumber: string
  }
  user?: {
    firstName: string
    lastName: string
  }
  cooperative?: {
    name: string
  }
}

interface CooperativeInfo {
  monthlyContribution: number
  name: string
  totalMembers?: number
  joinedDate?: string
}

interface CreditScore {
  score: number
  status: string
  lastUpdated: string
  details?: {
    monthlyConsistency: number
    paymentHistory: number
    loanRepayment: number
  }
}

function Summary() {
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [cooperativeInfo, setCooperativeInfo] = useState<CooperativeInfo>({
    monthlyContribution: 0,
    name: "Your Cooperative",
    totalMembers: 0,
    joinedDate: undefined,
  })
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(5)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [selectedContribution, setSelectedContribution] = useState<Contribution | null>(null)

  const { data: creditScore } = useQuery({
    queryKey: ["creditScore"],
    queryFn: async () => {
      const response = await axios.get("/api/credit-score")
      return response.data as CreditScore
    },
    retry: 1,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contributionsResponse, cooperativeResponse] = await Promise.all([
          fetch("/api/payments/member-contribution", {
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }),
          fetch("/api/cooperative/stats", {
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          }),
        ])

        if (!contributionsResponse.ok) {
          throw new Error(`Failed to fetch contributions: ${contributionsResponse.statusText}`)
        }

        if (!cooperativeResponse.ok) {
          throw new Error(`Failed to fetch cooperative data: ${cooperativeResponse.statusText}`)
        }

        const contributionsData = await contributionsResponse.json()
        const cooperativeData = await cooperativeResponse.json()

        // Log the response data to debug
        console.log('Contributions data:', contributionsData)
        console.log('Cooperative data:', cooperativeData)

        // Handle the contributions data structure
        if (contributionsData && Array.isArray(contributionsData)) {
          setContributions(contributionsData)
        } else if (contributionsData && Array.isArray(contributionsData.payments)) {
          setContributions(contributionsData.payments)
        } else if (contributionsData && Array.isArray(contributionsData.data)) {
          setContributions(contributionsData.data)
        } else {
          console.error('Unexpected contributions data structure:', contributionsData)
          setContributions([])
        }
        
        // Handle the cooperative data structure
        if (cooperativeData) {
          setCooperativeInfo({
            monthlyContribution: cooperativeData.monthlyContribution || 0,
            name: cooperativeData.name || "Your Cooperative",
            totalMembers: cooperativeData.totalMembers || 0,
            joinedDate: cooperativeData.joinedDate,
          })
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        setError(error instanceof Error ? error.message : "Failed to fetch data")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  // Calculate totals and next payment
  const totalContributions = contributions
    .filter((contrib) => contrib.status?.toLowerCase() === "approved")
    .reduce((sum, contrib) => sum + contrib.amount, 0)

  const activeContributions = contributions.filter((contrib) => contrib.status?.toLowerCase() === "approved").length

  // Update safe date parsing function
  const parseSafeDate = (dateInput: string | Date | undefined): Date | null => {
    if (!dateInput) return null;
    try {
      const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
      return isValid(date) ? date : null;
    } catch (e) {
      console.error("Error parsing date:", e);
      return null;
    }
  };

  // Update how we find next payment
  const nextPayment = contributions
    .sort((a, b) => {
      const dateA = parseSafeDate(a.contributionDate);
      const dateB = parseSafeDate(b.contributionDate);
      if (!dateA || !dateB) return 0;
      return dateB.getTime() - dateA.getTime();
    })
    .find((contrib) => {
      console.log('Checking contribution:', {
        id: contrib.id,
        nextPaymentAmount: contrib.nextPaymentAmount,
        nextPaymentDate: contrib.nextPaymentDate,
        status: contrib.status
      });
      return contrib.nextPaymentAmount !== null && contrib.nextPaymentAmount !== undefined;
    });

  // Calculate next payment amount and date
  const calculateNextPayment = () => {
    console.log('Calculating next payment with:', nextPayment);
    
    if (nextPayment?.nextPaymentAmount) {
      try {
        // If nextPaymentDate is not provided, default to next month
        const date = nextPayment.nextPaymentDate 
          ? parseSafeDate(nextPayment.nextPaymentDate)
          : addMonths(new Date(), 1);
        
        console.log('Parsed date:', date, 'Is valid:', date ? isValid(date) : false);
        
        if (date && isValid(date)) {
          return {
            amount: nextPayment.nextPaymentAmount,
            date: format(date, "MMM dd, yyyy"),
            isScheduled: true
          };
        }
      } catch (e) {
        console.error("Error parsing next payment date:", e);
      }
    }

    return {
      amount: 0,
      date: "Not scheduled",
      isScheduled: false
    };
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-ZM", {
      style: "currency",
      currency: "ZMW",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  // Get status color
  const getStatusColor = (status: string) => {
    const statusLower = status?.toLowerCase() || ""
    if (statusLower === "approved") return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
    if (statusLower === "pending") return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
    return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
  }

  // Get score color
  const getScoreColor = (score: number) => {
    if (score >= 700) return "#10b981" // green
    if (score >= 600) return "#3b82f6" // blue
    if (score >= 500) return "#f59e0b" // yellow
    return "#ef4444" // red
  }

  // Update download receipt function
  const downloadReceipt = async (contribution: Contribution) => {
    try {
      Promise.all([
        import('jspdf'),
        import('jspdf-autotable')
      ]).then(([{ default: JsPDF }, autoTable]) => {
        const doc = new JsPDF();
        
        // Add title and logo
        doc.setFontSize(20);
        doc.text("CONTRIBUTION RECEIPT", 105, 20, { align: "center" });
        
        // Add receipt details
        doc.setFontSize(12);
        doc.text("Receipt Details", 20, 40);
        
        // Create receipt content with correct date field
        const receiptData = [
          ["Date", contribution.contributionDate ? format(new Date(contribution.contributionDate), "MMM dd, yyyy") : "Unknown Date"],
          ["Amount", formatCurrency(contribution.amount)],
          ["Status", contribution.status || "Unknown"],
          ["Member", `${contribution.user?.firstName} ${contribution.user?.lastName}` || cooperativeInfo?.name || "Member"],
          ["Transaction ID", contribution.accountTransaction?.referenceNumber || contribution.id],
          ["Cooperative", contribution.cooperative?.name || cooperativeInfo?.name || "Unknown"],
          ["Payment Method", contribution.paymentMethod || "Unknown"],
          ["Category", contribution.category || "Unknown"]
        ];
        
        // Add table using autoTable
        autoTable.default(doc, {
          startY: 50,
          head: [],
          body: receiptData,
          theme: 'grid',
          styles: {
            fontSize: 10,
            cellPadding: 5,
          },
          columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 40 },
            1: { cellWidth: 100 },
          },
        });
        
        // Add footer
        const finalY = (doc as any).lastAutoTable.finalY || 150;
        doc.setFontSize(10);
        doc.text("Thank you for your contribution!", 105, finalY + 20, { align: "center" });
        
        // Save the PDF with correct date in filename
        const filename = `contribution-receipt-${contribution.contributionDate ? format(new Date(contribution.contributionDate), "yyyy-MM-dd") : "unknown-date"}.pdf`;
        doc.save(filename);

        toast({
          title: "Success",
          description: "Receipt downloaded successfully",
          duration: 3000,
        });
      });
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast({
        title: "Error",
        description: "Failed to download receipt",
        variant: "destructive",
      });
    }
  };

  // Update view details function
  const viewDetails = (contribution: Contribution) => {
    setSelectedContribution(contribution)
    setIsDetailsOpen(true)
  }

  // Add pagination calculation
  const totalPages = Math.ceil(contributions.length / itemsPerPage)
  const paginatedContributions = contributions
    .sort((a, b) => {
      try {
        return new Date(b.contributionDate || 0).getTime() - new Date(a.contributionDate || 0).getTime()
      } catch (e) {
        return 0
      }
    })
    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  if (isLoading) {
    return<SkeletonLoader/>
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-400">
        <h3 className="font-medium mb-1">Unable to load contribution data</h3>
        <p className="text-sm">{error}. Please try again later.</p>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col gap-6 overflow-hidden">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-all hover:shadow-md">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
                <Wallet className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Total
              </span>
            </div>
            <div className="mb-1 text-2xl font-semibold">{formatCurrency(totalContributions)}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{activeContributions} active contributions</div>
          </div>
          <button className="w-full bg-gray-50 dark:bg-gray-800/50 px-5 py-3 flex justify-between items-center text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span>View details</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-all hover:shadow-md">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Next Payment
              </span>
            </div>
            <div className="mb-1 text-2xl font-semibold">
              {calculateNextPayment().isScheduled 
                ? formatCurrency(calculateNextPayment().amount)
                : "Not scheduled"}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
              <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
              {calculateNextPayment().isScheduled 
                ? `Due on ${calculateNextPayment().date}`
                : "No payment scheduled"}
            </div>
          </div>
          <button className="w-full bg-gray-50 dark:bg-gray-800/50 px-5 py-3 flex justify-between items-center text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span>Schedule payment</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-all hover:shadow-md sm:col-span-2 lg:col-span-1">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg">
                <PiggyBank className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Monthly
              </span>
            </div>
            <div className="mb-1 text-2xl font-semibold">
              {formatCurrency(cooperativeInfo?.monthlyContribution || 0)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Required for {cooperativeInfo?.name}</div>
          </div>
          <button className="w-full bg-gray-50 dark:bg-gray-800/50 px-5 py-3 flex justify-between items-center text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span>View requirements</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Credit Score */}
      {/* {creditScore && (
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-lg font-semibold">Credit Score</h2>
              <div className="flex items-center text-xs font-medium text-gray-500 dark:text-gray-400">
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                Last updated:{" "}
                {creditScore.lastUpdated && isValid(new Date(creditScore.lastUpdated))
                  ? format(new Date(creditScore.lastUpdated), "MMM dd, yyyy")
                  : "Never"}
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-start gap-8">
              <div className="relative w-36 h-36 flex-shrink-0 mx-auto md:mx-0">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                    className="dark:stroke-gray-700"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={getScoreColor(creditScore.score)}
                    strokeWidth="10"
                    strokeDasharray="283"
                    strokeDashoffset={283 - 283 * (creditScore.score / 850)}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">{creditScore.score}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{creditScore.status}</span>
                </div>
              </div>

              {creditScore.details && (
                <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Payment Consistency</div>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-semibold mr-1">
                        {creditScore.details?.monthlyConsistency ? Number(creditScore.details.monthlyConsistency).toFixed(1) : "0.0"}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">%</span>
                    </div>
                    <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${creditScore.details?.monthlyConsistency || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Payment History</div>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-semibold mr-1">
                        {creditScore.details?.paymentHistory ? Number(creditScore.details.paymentHistory).toFixed(1) : "0.0"}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">%</span>
                    </div>
                    <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${creditScore.details?.paymentHistory || 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Loan Repayment</div>
                    <div className="flex items-baseline">
                      <span className="text-2xl font-semibold mr-1">
                        {creditScore.details?.loanRepayment ? Number(creditScore.details.loanRepayment).toFixed(1) : "0.0"}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">%</span>
                    </div>
                    <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${creditScore.details?.loanRepayment || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <Button variant="outline" size="sm" className="gap-1.5">
                <span>View full report</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )} */}
      {/* Contributions & Analytics Tabs */}
      <Tabs defaultValue="contributions" className="min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <TabsList className="h-9">
            <TabsTrigger value="contributions" className="text-xs sm:text-sm">
              Contributions
            </TabsTrigger>
            {/* <TabsTrigger value="analytics" className="text-xs sm:text-sm">
              Analytics
            </TabsTrigger> */}
          </TabsList>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filter</span>
            </Button>
            <Button variant="outline" size="sm" className="h-9 gap-1.5">
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </div>
        </div>

        <TabsContent value="contributions" className="mt-0">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            {contributions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center p-6">
                <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-full mb-4">
                  <Plus className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                </div>
                <h3 className="text-lg font-medium mb-2">No contributions yet</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
                  Start contributing to build your credit score and access loan opportunities.
                </p>
                <Button>Make Your First Contribution</Button>
              </div>
            ) : (
              <>
                {/* Desktop view */}
                <div className="hidden sm:block">
                  <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead>
                        <tr>
                          <th className="px-4 py-3.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-4 py-3.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3.5 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedContributions.map((contribution, index) => (
                          <tr key={contribution.id || index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                <span>
                                  {parseSafeDate(contribution.contributionDate)
                                    ? format(parseSafeDate(contribution.contributionDate)!, "MMM dd, yyyy")
                                    : "Unknown date"}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                              {formatCurrency(contribution.amount)}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                className={cn(
                                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                                  getStatusColor(contribution.status || ""),
                                )}
                              >
                                {contribution.status || "Unknown"}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onSelect={() => viewDetails(contribution)}>
                                    View details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onSelect={() => downloadReceipt(contribution)}>
                                    Download receipt
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Showing <span className="font-medium">{Math.min(currentPage * itemsPerPage, contributions.length)}</span> of{" "}
                      <span className="font-medium">{contributions.length}</span> contributions
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Mobile view - update with pagination */}
                <div className="sm:hidden divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedContributions.map((contribution, index) => (
                    <div key={contribution.id || index} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium">{formatCurrency(contribution.amount)}</div>
                        <span
                          className={cn(
                            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                            getStatusColor(contribution.status || ""),
                          )}
                        >
                          {contribution.status || "Unknown"}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-3.5 w-3.5 mr-1.5" />
                        {parseSafeDate(contribution.contributionDate)
                          ? format(parseSafeDate(contribution.contributionDate)!, "MMM dd, yyyy")
                          : "Unknown date"}
                      </div>
                      <div className="mt-3 flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-2 text-xs"
                          onClick={() => viewDetails(contribution)}
                        >
                          View details
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-2 text-xs"
                          onClick={() => downloadReceipt(contribution)}
                        >
                          Download receipt
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="p-4 flex justify-between items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* <TabsContent value="analytics" className="mt-0">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            <div className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-lg font-semibold">Contribution Analytics</h2>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    Last 30 days
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-center h-64 sm:h-80 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div className="text-center p-6">
                  <LineChart className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">Analytics visualization coming soon</p>
                  <Button variant="outline" size="sm">
                    Request early access
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total this month</div>
                  <div className="text-2xl font-semibold">{formatCurrency(totalContributions / 3)}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Average contribution</div>
                  <div className="text-2xl font-semibold">
                    {formatCurrency(activeContributions > 0 ? totalContributions / activeContributions : 0)}
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Contribution streak</div>
                  <div className="text-2xl font-semibold">3 months</div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent> */}
      </Tabs>

      {/* Add Contribution Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Contribution Details</DialogTitle>
          </DialogHeader>
          {selectedContribution && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                  <p className="font-medium">
                    {parseSafeDate(selectedContribution.contributionDate)
                      ? format(parseSafeDate(selectedContribution.contributionDate)!, "MMM dd, yyyy")
                      : "Unknown date"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Amount</p>
                  <p className="font-medium">{formatCurrency(selectedContribution.amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1",
                      getStatusColor(selectedContribution.status || ""),
                    )}
                  >
                    {selectedContribution.status || "Unknown"}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Payment Method</p>
                  <p className="font-medium">{selectedContribution.paymentMethod || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Category</p>
                  <p className="font-medium">{selectedContribution.category || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Transaction ID</p>
                  <p className="font-medium">{selectedContribution.accountTransaction?.referenceNumber || selectedContribution.id}</p>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadReceipt(selectedContribution)}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Receipt
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function ContributionSummary() {
  const queryClient = new QueryClient()
  return (
    <div className="w-full overflow-hidden">
      <QueryClientProvider client={queryClient}>
        <Summary />
      </QueryClientProvider>
    </div>
  )
}

