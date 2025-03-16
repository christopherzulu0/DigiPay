import type { Metadata } from "next"

import { CreateInviteDialog } from "@/components/create-invite-dialog"
import { Button } from "@/components/ui/button"
import { UserPlus } from "lucide-react"
import InvitesList from "@/components/invites-list"



export const metadata: Metadata = {
  title: "Invites | Cooperative Loan Group Dashboard",
  description: "Manage invites for your cooperative loan group",
}

export default function InvitesPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Adding Members To The Group</h1>
        <CreateInviteDialog>
          <Button>
            <UserPlus className="mr-2 h-4 w-4" />
           Add Member
          </Button>
        </CreateInviteDialog>
      </div>
      <InvitesList />
    </div>
  )
}

