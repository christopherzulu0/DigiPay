import { auth } from "@clerk/nextjs/server";
import { prisma } from "./prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";

export async function getCurrentUser() {
  const { userId } = auth();

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      clerkUserId: userId,
      
    },
  });

  return user;
}

export async function hasPermission(userId: string, requiredPermission: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          permissions: true
        }
      }
    }
  });

  if (!user) return false;

  // Super admin has all permissions
  if (user.role === UserRole.SUPER_ADMIN) return true;

  // Check if any of the user's roles have the required permission
  return user.roles.some(role => 
    role.permissions.some(permission => permission.name === requiredPermission)
  );
}

export function withPermission(permission: string) {
  return async function(req: Request) {
    const session = await getServerSession();
    
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const hasRequiredPermission = await hasPermission(session.user.id, permission);
    
    if (!hasRequiredPermission) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    
    return null; // Continue with the request
  };
}