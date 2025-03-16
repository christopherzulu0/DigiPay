import { prisma } from "@/lib/prisma"

export default async function PendingKYCs() {
  const pendingKYCs = await prisma.kYC.findMany({
    where: { status: "PENDING" },
    include: { user: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Pending KYCs</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>ID Type</th>
            <th>ID Number</th>
            <th>Submitted Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pendingKYCs.map((kyc) => (
            <tr key={kyc.id}>
              <td>
                {kyc.user.firstName} {kyc.user.lastName}
              </td>
              <td>{kyc.idType}</td>
              <td>{kyc.idNumber}</td>
              <td>{kyc.createdAt.toLocaleDateString()}</td>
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

