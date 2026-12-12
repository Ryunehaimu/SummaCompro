import NextAuth, { CredentialsSignin } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { authConfig } from '@/auth.config';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

// Custom error codes surfaced to the login form via signIn result.code
class UserNotFoundError extends CredentialsSignin {
  code = 'user_not_found';
}
class WrongPasswordError extends CredentialsSignin {
  code = 'wrong_password';
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          await bcrypt.compare(password, '$2b$10$invalidhashtopreventtimingattacks');
          throw new UserNotFoundError();
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) throw new WrongPasswordError();

        return { id: user.id, email: user.email, role: user.role };
      },
    }),
  ],
});
