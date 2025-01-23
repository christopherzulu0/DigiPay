import { prisma } from "@/lib/prisma"

export default async function KYCApprovals() {
  const approvedKYCs = await prisma.kYC.findMany({
    where: { status: "APPROVED" },
    include: { user: true },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">KYC Approvals</h1>
      <table className="min-w-full">
        <thead>
          <tr>
            <th>User</th>
            <th>ID Type</th>
            <th>ID Number</th>
            <th>Verified Date</th>
          </tr>
        </thead>
        <tbody>
          {approvedKYCs.map((kyc) => (
            <tr key={kyc.id}>
              <td>
                {kyc.user.firstName} {kyc.user.lastName}
              </td>
              <td>{kyc.idType}</td>
              <td>{kyc.idNumber}</td>
              <td>{kyc.verifiedDate?.toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

