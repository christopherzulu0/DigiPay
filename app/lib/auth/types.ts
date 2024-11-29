export type UserSession = {
  id: number;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

export type AuthenticatedResponse = {
  user: UserSession | null;
  error?: string;
} 