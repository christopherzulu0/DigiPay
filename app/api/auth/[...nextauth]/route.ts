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
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signin',
    error: '/auth/error',
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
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
              status: true,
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
            status: user.status,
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
      if (user) {
        token.id = user.id
        token.role = user.role
        token.email = user.email
        token.status = user.status
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role as UserRole
        session.user.status = token.status
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // Handle callback URL from sign-in page
      const callbackUrl = new URL(url).searchParams.get('callbackUrl')
      if (callbackUrl) {
        const validCallbackUrl = callbackUrl.startsWith(baseUrl) ? callbackUrl : baseUrl
        return validCallbackUrl
      }

      // If the url is relative, prefix it with the base URL
      if (url.startsWith("/")) {
        url = `${baseUrl}${url}`
      }
      
      // If it's an absolute URL but not from our site, use the base URL
      if (!url.startsWith(baseUrl)) {
        return baseUrl
      }
      
      return url
    },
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
  debug: process.env.NODE_ENV === 'development',
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }