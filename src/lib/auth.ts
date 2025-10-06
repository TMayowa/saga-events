import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from './db';

export const { handlers: { GET, POST }, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: 'database' },
  providers: [
    ...(process.env.GITHUB_ID ? [GitHub] : []),
    // Email provider disabled - install nodemailer to enable
    // ...(process.env.EMAIL_SERVER ? [Email({ server: process.env.EMAIL_SERVER, from: process.env.EMAIL_FROM })] : [])
  ],
});
