import { CheckCircle2 } from "lucide-react"

const topProducts = [
  { name: "Savings Account", revenue: "$1,200,000", growth: "+12%" },
  { name: "Credit Card", revenue: "$980,000", growth: "+8%" },
  { name: "Personal Loan", revenue: "$850,000", growth: "+15%" },
  { name: "Mortgage", revenue: "$2,300,000", growth: "+5%" },
  { name: "Investment Fund", revenue: "$1,800,000", growth: "+20%" },
]

export function TopProducts() {
  return (
    <div className="rounded-lg border bg-card p-6">
      <h3 className="text-lg font-medium mb-4">Top Products</h3>
      <div className="space-y-4">
        {topProducts.map((product) => (
          <div key={product.name} className="flex items-center p-3 rounded-md border bg-background">
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            <div className="ml-4 space-y-1 flex-1">
              <p className="text-sm font-medium leading-none">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.revenue}</p>
            </div>
            <div className="ml-auto font-medium text-green-500">{product.growth}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

