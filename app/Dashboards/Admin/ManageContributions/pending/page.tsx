import { prisma } from "@/lib/prisma"

export default async function PendingContributions() {
  const pendingContributions = await prisma.contribution.findMany({
    where: { status: "PENDING" },
    include: { user: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Pending Contributions</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Payment Method</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pendingContributions.map((contribution) => (
            <tr key={contribution.id}>
              <td>
                {contribution.user.firstName} {contribution.user.lastName}
              </td>
              <td>${contribution.amount.toFixed(2)}</td>
              <td>{contribution.contributionDate.toLocaleDateString()}</td>
              <td>{contribution.paymentMethod}</td>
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

