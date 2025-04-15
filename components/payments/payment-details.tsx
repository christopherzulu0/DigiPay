import {
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  CreditCard,
  Building,
  FileText,
  Tag,
  Calendar,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"

interface PaymentDetailsProps {
  payment: any
  type: "in" | "out"
}

export function PaymentDetails({ payment, type }: PaymentDetailsProps) {
  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />
      case "failed":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />
    }
  }

  const getCategoryLabel = (category) => {
    if (type === "in") {
      const labels = {
        loan: "Loan Repayment",
        contribution: "Monthly Contribution",
        fee: "Service Fee",
        interest: "Interest Income",
        deposit: "Deposit",
      }
      return labels[category] || category
    } else {
      const labels = {
        loan: "Loan Disbursement",
        withdrawal: "Withdrawal",
        expense: "Operational Expense",
        dividend: "Dividend Payment",
        refund: "Refund",
      }
      return labels[category] || category
    }
  }

  const getGatewayLabel = (gateway) => {
    const labels = {
      paystack: "Paystack",
      flutterwave: "Flutterwave",
      stripe: "Stripe",
      bank: "Bank Transfer",
      cash: "Cash",
    }
    return labels[gateway] || gateway
  }

  const getGroupName = (groupId) => {
    const groups = {
      group1: "Savings Group Alpha",
      group2: "Investment Club Beta",
      group3: "Loan Circle Gamma",
      group4: "Emergency Fund Delta",
    }
    return groups[groupId] || groupId
  }

  const generateReceipt = () => {
    // Create receipt content
    const receiptContent = `
      DIGIPAY PAYMENT RECEIPT
      ----------------------
      Receipt No: ${payment.id}
      Date: ${format(new Date(payment.date), "MMM d, yyyy HH:mm")}
      
      Payment Details:
      ---------------
      Amount: K ${payment.amount.toFixed(2)}
      Status: ${payment.status.toUpperCase()}
      Type: ${type === "in" ? "Payment Received" : "Payment Sent"}
      Category: ${getCategoryLabel(payment.category)}
      Group: ${getGroupName(payment.group)}
      
      Transaction Info:
      ----------------
      Reference: ${payment.reference}
      Payment Method: ${getGatewayLabel(payment.gateway)}
      ${type === "in" ? "Payer" : "Payee"}: ${type === "in" ? payment.payer : payment.payee}
      
      Description:
      -----------
      ${payment.description}
      
      This is an official receipt from DigiPay.
      Thank you for your business!
    `

    // Create a Blob with the receipt content
    const blob = new Blob([receiptContent], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)
    
    // Create a temporary link element
    const link = document.createElement("a")
    link.href = url
    link.download = `receipt-${payment.id}.txt`
    
    // Trigger the download
    document.body.appendChild(link)
    link.click()
    
    // Clean up
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          {type === "in" ? (
            <ArrowUpRight className="h-6 w-6 text-green-500" />
          ) : (
            <ArrowDownRight className="h-6 w-6 text-red-500" />
          )}
          <h3 className="text-xl font-semibold">{type === "in" ? "Payment Received" : "Payment Sent"}</h3>
        </div>
        <div className="flex items-center gap-2 mt-2 md:mt-0">
          {getStatusIcon(payment.status)}
          <span className="font-medium capitalize">{payment.status}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Payment ID</h4>
            <p className="font-mono">{payment.id}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Reference</h4>
            <p className="font-mono">{payment.reference}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">{type === "in" ? "Payer" : "Payee"}</h4>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <p>{type === "in" ? payment.payer : payment.payee}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Category</h4>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-muted-foreground" />
              <p>{getCategoryLabel(payment.category)}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Group</h4>
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <p>{getGroupName(payment.group)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Amount</h4>
            <p className="text-2xl font-bold">K {payment.amount.toFixed(2)}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Date & Time</h4>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <p>{new Date(payment.date).toLocaleString()}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Payment Method</h4>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <p>{getGatewayLabel(payment.gateway)}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <p>{payment.description}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <h4 className="font-medium">Payment Timeline</h4>
        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <div className="mt-0.5">
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
            <div>
              <p className="font-medium">Payment {type === "in" ? "Received" : "Initiated"}</p>
              <p className="text-sm text-muted-foreground">{new Date(payment.date).toLocaleString()}</p>
            </div>
          </div>

          {payment.status === "completed" && (
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div>
                <p className="font-medium">Payment Completed</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(new Date(payment.date).getTime() + 5 * 60000).toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {payment.status === "pending" && (
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <Clock className="h-4 w-4 text-yellow-500" />
              </div>
              <div>
                <p className="font-medium">Payment Processing</p>
                <p className="text-sm text-muted-foreground">Awaiting confirmation from payment provider</p>
              </div>
            </div>
          )}

          {payment.status === "failed" && (
            <div className="flex items-start gap-2">
              <div className="mt-0.5">
                <XCircle className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <p className="font-medium">Payment Failed</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(new Date(payment.date).getTime() + 2 * 60000).toLocaleString()}
                </p>
                <p className="text-sm text-red-500">Transaction declined by payment provider</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => window.history.back()}>
          Close
        </Button>
        <Button onClick={generateReceipt}>
          <FileText className="mr-2 h-4 w-4" />
          Generate Receipt
        </Button>
      </div>
    </div>
  )
}

