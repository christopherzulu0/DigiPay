import { prisma } from "@/lib/prisma"

export default async function LoanHistory() {
  const loanHistory = await prisma.loanApplication.findMany({
    where: { status: { in: ["APPROVED", "REJECTED", "COMPLETED"] } },
    include: { user: true, loan: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Loan History</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>Loan Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Application Date</th>
          </tr>
        </thead>
        <tbody>
          {loanHistory.map((loan) => (
            <tr key={loan.id}>
              <td>
                {loan.user.firstName} {loan.user.lastName}
              </td>
              <td>{loan.loan.name}</td>
              <td>${loan.amount.toFixed(2)}</td>
              <td>{loan.status}</td>
              <td>{loan.applicationDate.toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

