import { ArrowDown, ArrowUp, Calendar, CreditCard, Tag, Wallet, Clock, CheckCircle, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"

export function TransactionDetails({ transaction }) {
  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />
      case "failed":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return null
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "contribution":
        return <Wallet className="h-5 w-5 text-blue-500" />
      case "loan_repayment":
        return <ArrowUp className="h-5 w-5 text-red-500" />
      case "loan_disbursement":
        return <ArrowDown className="h-5 w-5 text-green-500" />
      case "withdrawal":
        return <ArrowUp className="h-5 w-5 text-red-500" />
      case "deposit":
        return <ArrowDown className="h-5 w-5 text-green-500" />
      case "fee":
        return <Tag className="h-5 w-5 text-orange-500" />
      case "interest":
        return <CreditCard className="h-5 w-5 text-purple-500" />
      default:
        return <Calendar className="h-5 w-5 text-gray-500" />
    }
  }

  const getTypeLabel = (type) => {
    const labels = {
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

  const getCategoryLabel = (category) => {
    return category.charAt(0).toUpperCase() + category.slice(1).replace("_", " ")
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-300">
            Completed
          </Badge>
        )
      case "pending":
        return (
          <Badge
            variant="outline"
            className="text-yellow-600 border-yellow-600 hover:bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300"
          >
            Pending
          </Badge>
        )
      case "failed":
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

  const getPaymentMethodLabel = (method) => {
    const labels = {
      bank_transfer: "Bank Transfer",
      mobile_money: "Mobile Money",
      cash: "Cash",
      card: "Card Payment",
    }
    return labels[method] || method
  }

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-muted">{getTypeIcon(transaction.type)}</div>
          <div>
            <h3 className="text-lg font-semibold">{getTypeLabel(transaction.type)}</h3>
            <p className="text-sm text-muted-foreground">{getCategoryLabel(transaction.category)}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span
            className={`text-2xl font-bold ${transaction.amount >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
          >
            {transaction.amount >= 0 ? "+" : ""}₦{Math.abs(transaction.amount).toFixed(2)}
          </span>
          <div className="flex items-center gap-2 mt-1">
            {getStatusIcon(transaction.status)}
            <span className="text-sm">{getStatusBadge(transaction.status)}</span>
          </div>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Transaction Details</h4>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Transaction ID</span>
                  <span>{transaction.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Reference Number</span>
                  <span>{transaction.referenceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Date & Time</span>
                  <span>{transaction.date.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Payment Method</span>
                  <span>{getPaymentMethodLabel(transaction.paymentMethod)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
            <Card>
              <CardContent className="p-4">
                <p>{transaction.description}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Transaction processed through {transaction.cooperative}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Related Information</h4>
            <Card>
              <CardContent className="p-4 space-y-3">
                {transaction.metadata.contributionId && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Contribution ID</span>
                    <span>CONT-{transaction.metadata.contributionId}</span>
                  </div>
                )}
                {transaction.metadata.loanId && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Loan ID</span>
                    <span>LOAN-{transaction.metadata.loanId}</span>
                  </div>
                )}
                {transaction.metadata.goalId && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Goal ID</span>
                    <span>GOAL-{transaction.metadata.goalId}</span>
                  </div>
                )}
                {transaction.metadata.fees > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Processing Fee</span>
                    <span>₦{transaction.metadata.fees.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Counterparty</span>
                  <span>{transaction.counterparty}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Transaction Timeline</h4>
            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-2 w-2 rounded-full bg-green-500"></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">Transaction Initiated</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(transaction.date.getTime() - 1000 * 60 * 5).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-2 w-2 rounded-full bg-green-500"></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">Payment Processing</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(transaction.date.getTime() - 1000 * 60 * 2).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-2 w-2 rounded-full bg-green-500"></div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        Transaction{" "}
                        {transaction.status === "completed"
                          ? "Completed"
                          : transaction.status === "pending"
                            ? "Pending"
                            : "Failed"}
                      </span>
                      <span className="text-xs text-muted-foreground">{transaction.date.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

