import { prisma } from "@/lib/prisma"

export default async function RejectedKYCs() {
  const rejectedKYCs = await prisma.kYC.findMany({
    where: { status: "REJECTED" },
    include: { user: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Rejected KYCs</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>ID Type</th>
            <th>ID Number</th>
            <th>Rejected Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rejectedKYCs.map((kyc) => (
            <tr key={kyc.id}>
              <td>
                {kyc.user.firstName} {kyc.user.lastName}
              </td>
              <td>{kyc.idType}</td>
              <td>{kyc.idNumber}</td>
              <td>{kyc.rejectedDate?.toLocaleDateString()}</td>
              <td>
                <button className="bg-blue-500 text-white px-2 py-1 rounded">Review</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

