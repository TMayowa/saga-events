import NextAuth from 'next-auth';
import { getServerSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import Apple from 'next-auth/providers/apple';
import Email from 'next-auth/providers/email';
import GitHub from 'next-auth/providers/github';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './db';
import { verifyPassword } from './password';

const OAUTH_ONLY = process.env.NEXT_PUBLIC_OAUTH_ONLY === '1';

export const authOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: OAUTH_ONLY ? 'database' as const : 'jwt' as const },
  pages: { signIn: '/sign-in' },
  callbacks: {
    async session({ session, token, user }: { session: any; token: any; user: any }) {
      if (session.user) {
        // For JWT strategy, use token; for database strategy, use user
        (session.user as any).role = token?.role || (user as any)?.role || 'attendee';
        if (token?.sub) {
          (session.user as any).id = token.sub;
        }
      }
      return session;
    },
    async jwt({ token, user }: { token: any; user: any }) {
      // Persist the user role to the token after sign-in
      if (user) {
        token.role = user.role || 'attendee';
      }
      return token;
    }
  },
  providers: [
    ...(!OAUTH_ONLY ? [Credentials({
      name: 'Credentials',
      credentials: {
        username: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(creds) {
        if (!creds?.username || !creds?.password) return null;
        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: creds.username as string },
              { name: creds.username as string }
            ]
          }
        });
        if (!user?.passwordHash) return null;
        const ok = await verifyPassword(creds.password as string, user.passwordHash);
        return ok ? {
          id: user.id,
          email: user.email ?? undefined,
          name: user.name ?? undefined,
          image: user.image ?? undefined,
          role: user.role
        } : null;
      }
    })] : []),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? [Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events',
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    })] : []),
    ...(process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET ? [Apple({
      clientId: process.env.APPLE_CLIENT_ID!,
      clientSecret: process.env.APPLE_CLIENT_SECRET!
    })] : []),
    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET ? [GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!
    })] : []),
    ...(process.env.EMAIL_SERVER ? [Email({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM
    })] : [])
  ]
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

// Export auth function for use in API routes and server components
export async function auth() {
  return getServerSession(authOptions);
}
