import type { NextAuthOptions, User as NextAuthUser, Profile, Account } from "next-auth"
import type { User as PrismaUser } from "@prisma/client"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { compare } from "bcryptjs"
import { UserRole, UserStatus } from "@prisma/client"
import GoogleProvider from "next-auth/providers/google"

interface CustomUser extends NextAuthUser {
  id: number;
  role: UserRole;
  status: UserStatus;
  firstName: string;
  lastName: string;
}

interface GoogleProfile extends Profile {
  given_name?: string;
  family_name?: string;
}

const config: NextAuthOptions = {
  debug: true,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          console.log('Missing email or password');
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email,
          },
          select: {
            id: true,
            email: true,
            password: true,
            firstName: true,
            lastName: true,
            role: true,
            status: true,
          }
        });

        if (!user) {
          console.log('User not found');
          return null;
        }

        const isPasswordValid = await compare(
          credentials.password,
          user.password
        );

        if (!isPasswordValid) {
          console.log('Invalid password');
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
        } as CustomUser;
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: 'openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events'
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      // console.log('SignIn callback - user:', JSON.stringify(user, null, 2));
      // console.log('SignIn callback - account:', JSON.stringify(account, null, 2));
      // console.log('SignIn callback - profile:', JSON.stringify(profile, null, 2));

      try {
        if (account?.provider === 'google' && profile) {
          const googleProfile = profile as GoogleProfile;
          
          if (!user.email) {
            console.error('No email provided by Google');
            return false;
          }

          let dbUser = await prisma.user.findUnique({
            where: { email: user.email }
          });

          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email: user.email,
                firstName: googleProfile.given_name || '',
                lastName: googleProfile.family_name || '',
                memberId: `M${Date.now()}`,
                nrcPassportNumber: '',
                nrcPassportImage: '',
                residentialAddress: '',
                gender: '',
                dob: `Date.now()`,
                primaryContact: '',
                password: '',
                role: 'MEMBER',
                status: 'PENDING'
              }
            });
          }

          if (!dbUser) {
            console.error('Failed to create or find user');
            return false;
          }

          // Update or create the account
          await prisma.account.upsert({
            where: {
              provider_providerAccountId: {
                provider: account.provider,
                providerAccountId: account.providerAccountId,
              },
            },
            update: {
              access_token: account.access_token,
              expires_at: account.expires_at,
              refresh_token: account.refresh_token,
              scope: account.scope,
              token_type: account.token_type,
              id_token: account.id_token,
            },
            create: {
              userId: dbUser.id,
              type: account.type,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              access_token: account.access_token,
              expires_at: account.expires_at,
              refresh_token: account.refresh_token,
              scope: account.scope,
              token_type: account.token_type,
              id_token: account.id_token,
            },
          });

          return true;
        }
      } catch (error) {
        console.error('Error in signIn callback:', error);
        return false;
      }

      return true;
    },
    async jwt({ token, user, account }) {
      // console.log('JWT callback - token:', JSON.stringify(token, null, 2));
      // console.log('JWT callback - user:', JSON.stringify(user, null, 2));
      // console.log('JWT callback - account:', JSON.stringify(account, null, 2));

      if (account?.provider === 'google') {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
      }

      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email! },
          select: {
            id: true,
            role: true,
            status: true
          }
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.status = dbUser.status;
        }
      }

      return token;
    },
    async session({ session, token }) {
      // console.log('Session callback - session:', JSON.stringify(session, null, 2));
      // console.log('Session callback - token:', JSON.stringify(token, null, 2));

      if (token && typeof token.id === 'number') {
        session.user = {
          ...session.user,
          id: token.id,
          role: token.role as UserRole,
          status: token.status as UserStatus,
        };
        session.accessToken = token.accessToken as string;
        session.refreshToken = token.refreshToken as string;
      } else {
        console.error('Invalid token in session callback:', token);
      }

      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};

export default config;

