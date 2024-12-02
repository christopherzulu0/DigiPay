import { UserRole } from "@prisma/client"

// Extend the default next-auth Session type
declare module "next-auth" {
  interface Session {
    user: {
      id: number
      email: string
      role: UserRole
      name: string
      firstName?: string
      lastName?: string
    }
  }

  interface User {
    id: number
    email: string
    role: UserRole
    firstName: string
    lastName: string
  }
}

// Extend the default next-auth JWT type
declare module "next-auth/jwt" {
  interface JWT {
    id: number
    role: UserRole
  }
}

export interface AuthenticatedUser {
  id: number
  email: string
  role: UserRole
  firstName: string
  lastName: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  user?: AuthenticatedUser
  token?: string
}

export interface RegistrationData {
  email: string
  password: string
  firstName: string
  lastName: string
  nrcPassportNumber: string
  residentialAddress: string
  nrcPassportImage: string
  gender: string
  dob: Date
  primaryContact: string
  role?: UserRole
}

export interface PasswordResetRequest {
  email: string
}

export interface PasswordResetData {
  token: string
  newPassword: string
}

export interface AuthError {
  message: string
  code?: string
  status?: number
} 