import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import { compare } from "bcryptjs"
import type { NextAuthOptions } from "next-auth"
import { UserRole } from "@prisma/client"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        console.log('Authorization attempt:', credentials?.email)

        if (!credentials?.email || !credentials?.password) {
          console.error('Missing credentials')
          return null
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            select: {
              id: true,
              email: true,
              password: true,
              role: true,
              firstName: true,
              lastName: true,
            }
          })

          if (!user) {
            console.error('No user found')
            return null
          }

          const isValid = await compare(credentials.password, user.password)

          if (!isValid) {
            console.error('Invalid password')
            return null
          }

          return {
            id: user.id.toString(),
            email: user.email,
            role: user.role,
            name: `${user.firstName} ${user.lastName}`,
          }
        } catch (error) {
          console.error('Authorization error:', error)
          return null
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      console.log('JWT Callback - Input:', { token, user, account })

      if (user) {
        token.id = user.id
        token.role = user.role
        token.email = user.email
      }
      console.log('JWT Callback - Output Token:', token)
      return token
    },
    async session({ session, token }) {
      console.log('Session Callback - Input:', { session, token })

      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role as UserRole
      }
      console.log('Session Callback - Output Session:', session)
      return session
    }
  },
  events: {
    async signIn(message) {
      console.log('Sign in event:', message)
    },
    async signOut(message) {
      console.log('Sign out event:', message)
    },
    async createUser(message) {
      console.log('User created:', message)
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }