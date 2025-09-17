// src/lib/auth.ts - NextAuth configuration
import { NextAuthOptions } from 'next-auth';
import EmailProvider from 'next-auth/providers/email';
import CredentialsProvider from 'next-auth/providers/credentials';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db, users } from '@/db';
import { eq } from 'drizzle-orm';

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db),
  providers: [
    // Demo login for testing (remove in production)
    CredentialsProvider({
      name: 'Demo Login',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'demo@example.com' },
      },
      async authorize(credentials) {
        if (credentials?.email) {
          // Check if user exists, if not create one
          let [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, credentials.email));

          if (!existingUser) {
            // Create new user
            [existingUser] = await db
              .insert(users)
              .values({
                id: 'demo-user-' + Date.now(),
                name: 'Demo User',
                email: credentials.email,
                createdAt: new Date(),
              })
              .returning();
          }

          return {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
          };
        }
        return null;
      },
    }),
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    verifyRequest: '/auth/verify-request',
    error: '/auth/error',
  },
  callbacks: {
    session: async ({ session, user, token }) => {
      if (session?.user) {
        // For credentials provider, use token
        if (token?.sub) {
          session.user.id = token.sub;
        } else if (user) {
          // For database sessions
          session.user.id = user.id;
        }
      }
      return session;
    },
    jwt: async ({ user, token }) => {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
  session: {
    strategy: 'jwt', // Changed from 'database' to 'jwt' for credentials provider
  },
};