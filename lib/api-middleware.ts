import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { hasPermission } from "./auth";

type Handler = (req: Request) => Promise<Response>;

export function withAuth(handler: Handler) {
  return async function(req: Request) {
    const session = await getServerSession();
    
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    
    return handler(req);
  };
}

export function withPermission(permission: string, handler: Handler) {
  return withAuth(async (req: Request) => {
    const session = await getServerSession();
    
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const hasRequiredPermission = await hasPermission(session.user.id, permission);
    
    if (!hasRequiredPermission) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    
    return handler(req);
  });
} 