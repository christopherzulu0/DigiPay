import { prisma } from "@/lib/prisma";
import { UserRole, UserStatus } from "@prisma/client";

interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  nrcPassportNumber?: string;
  nrcFrontImage?: string | null;
  nrcBackImage?: string | null;
  nrcPdfDocument?: string | null;
  residentialAddress?: string;
  gender?: string;
  dob?: Date;
  primaryContact?: string;
  email?: string;
  status?: UserStatus;
  role?: UserRole;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string | null;
}

export async function updateUser(userId: number, data: UpdateUserData) {
  try {
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        ...data,
        // Convert string date to Date object if provided
        dob: data.dob ? new Date(data.dob) : undefined,
      },
    });

    return {
      success: true,
      data: updatedUser,
    };
  } catch (error) {
    console.error("Error updating user:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update user",
    };
  }
}

// Function to update user status
export async function updateUserStatus(userId: number, status: UserStatus) {
  try {
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        status,
      },
    });

    return {
      success: true,
      data: updatedUser,
    };
  } catch (error) {
    console.error("Error updating user status:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update user status",
    };
  }
}

// Function to update user role
export async function updateUserRole(userId: number, role: UserRole) {
  try {
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        role,
      },
    });

    return {
      success: true,
      data: updatedUser,
    };
  } catch (error) {
    console.error("Error updating user role:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update user role",
    };
  }
} 