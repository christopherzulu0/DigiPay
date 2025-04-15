import { use } from "react"
import { GroupPageClient } from "./group-page-client"

export default function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  return <GroupPageClient params={resolvedParams} />
} 