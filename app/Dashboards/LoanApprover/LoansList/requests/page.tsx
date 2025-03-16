import { prisma } from "@/lib/prisma"

export default async function LoanRequests() {
  const loanRequests = await prisma.loanApplication.findMany({
    where: { status: "PENDING" },
    include: { user: true, loan: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Loan Requests</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>Loan Type</th>
            <th>Amount</th>
            <th>Duration</th>
            <th>Purpose</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loanRequests.map((request) => (
            <tr key={request.id}>
              <td>
                {request.user.firstName} {request.user.lastName}
              </td>
              <td>{request.loan.name}</td>
              <td>${request.amount.toFixed(2)}</td>
              <td>{request.duration} months</td>
              <td>{request.purpose}</td>
              <td>
                <button className="bg-green-500 text-white px-2 py-1 rounded mr-2">Approve</button>
                <button className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

