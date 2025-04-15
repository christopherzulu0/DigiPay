import { useSession } from "next-auth/react";
import { ReactNode, useEffect, useState } from "react";
import { hasPermission } from "@/lib/auth";

interface PermissionGateProps {
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGate({ permission, children, fallback = null }: PermissionGateProps) {
  const { data: session } = useSession();
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    async function checkPermission() {
      if (session?.user?.id) {
        const permitted = await hasPermission(session.user.id, permission);
        setHasAccess(permitted);
      }
    }

    checkPermission();
  }, [session, permission]);

  if (!session) {
    return fallback;
  }

  return hasAccess ? <>{children}</> : fallback;
} 