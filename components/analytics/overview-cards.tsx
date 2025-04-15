import { DollarSign, Users, CreditCard, TrendingUp } from "lucide-react"

const cards = [
  {
    title: "Total Revenue",
    icon: DollarSign,
    iconColor: "text-blue-500",
    iconBg: "bg-blue-100",
    value: "$45,231",
    change: "+20.1%",
    description: "Revenue this month",
  },
  {
    title: "New Customers",
    icon: Users,
    iconColor: "text-green-500",
    iconBg: "bg-green-100",
    value: "2,350",
    change: "+18.1%",
    description: "New sign-ups this month",
  },
  {
    title: "Active Accounts",
    icon: CreditCard,
    iconColor: "text-purple-500",
    iconBg: "bg-purple-100",
    value: "12,234",
    change: "+19%",
    description: "Accounts with activity",
  },
  {
    title: "Growth Rate",
    icon: TrendingUp,
    iconColor: "text-orange-500",
    iconBg: "bg-orange-100",
    value: "18.6%",
    change: "+5.4%",
    description: "Month-over-month growth",
  },
]

export function OverviewCards() {
  return (
    <>
      {cards.map((card) => (
        <div key={card.title} className="rounded-lg border bg-card p-6">
          <div className="flex justify-between items-center mb-4">
            <div className={`p-2 rounded-md ${card.iconBg}`}>
              <card.icon className={`h-5 w-5 ${card.iconColor}`} />
            </div>
            <span className="text-sm font-medium text-green-500">{card.change}</span>
          </div>
          <h3 className="text-sm text-muted-foreground mb-1">{card.title}</h3>
          <p className="text-2xl font-bold mb-1">{card.value}</p>
          <p className="text-xs text-muted-foreground">{card.description}</p>
        </div>
      ))}
    </>
  )
}

