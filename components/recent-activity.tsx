import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const recentActivity = [
  {
    name: "John Doe",
    email: "john@example.com",
    action: "Made a contribution",
    amount: "$500",
    date: "2 hours ago",
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    action: "Applied for a loan",
    amount: "$2,000",
    date: "5 hours ago",
  },
  {
    name: "Bob Johnson",
    email: "bob@example.com",
    action: "Joined the cooperative",
    date: "1 day ago",
  },
  {
    name: "Alice Brown",
    email: "alice@example.com",
    action: "Loan approved",
    amount: "$1,500",
    date: "2 days ago",
  },
]

export function RecentActivity() {
  return (
    <div className="space-y-8">
      {recentActivity.map((item, index) => (
        <div className="flex items-center" key={index}>
          <Avatar className="h-9 w-9">
            <AvatarImage src={`/avatars/${index + 1}.png`} alt="Avatar" />
            <AvatarFallback>
              {item.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{item.name}</p>
            <p className="text-sm text-muted-foreground">
              {item.action}
              {item.amount ? ` - ${item.amount}` : ""}
            </p>
          </div>
          <div className="ml-auto font-medium text-sm text-muted-foreground">{item.date}</div>
        </div>
      ))}
    </div>
  )
}

