import { prisma } from "@/lib/prisma"
import { DataTable } from "./data-table"
import { columns } from "./columns"

export default async function ManageUserRoles() {
  const users = await prisma.user.findMany({
    select: { id: true, firstName: true, lastName: true, email: true, role: true },
  })

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Manage User Roles</h1>
      <DataTable columns={columns} data={users} />
    </div>
  )
}

