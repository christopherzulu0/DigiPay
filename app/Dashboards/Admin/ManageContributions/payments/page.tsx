import { prisma } from "@/lib/prisma"

export default async function ContributionPayments() {
  const payments = await prisma.accountTransaction.findMany({
    where: { transactionType: { name: "CONTRIBUTION" } },
    include: { user: true, contribution: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Contribution Payments</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Reference Number</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td>
                {payment.user.firstName} {payment.user.lastName}
              </td>
              <td>${payment.amount.toFixed(2)}</td>
              <td>{payment.transactionDate.toLocaleDateString()}</td>
              <td>{payment.referenceNumber}</td>
              <td>{payment.contribution?.status || "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

