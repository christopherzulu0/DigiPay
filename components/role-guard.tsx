import { useUser } from "@clerk/nextjs"
import type { ReactNode } from "react"


interface RoleGuardProps {
  children: ReactNode
  allowedRoles: string[]
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { user } = useUser()

  if (!user || !allowedRoles.includes(user.role)) {
    return null
  }

  return <>{children}</>
}

