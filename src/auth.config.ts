import type { NextAuthConfig } from 'next-auth';

/**
 * Edge-safe Auth.js config. Must not import Node-only packages
 * (bcrypt, Prisma) — middleware/Turbopack would bundle them for the browser.
 */
export const authConfig = {
  providers: [],
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      },
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
        token.id = (user as { id?: string }).id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: unknown }).role = token.role;
        (session.user as { id?: unknown }).id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/admin/login',
  },
} satisfies NextAuthConfig;
