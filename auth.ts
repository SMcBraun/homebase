
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verifyPassword } from "better-auth/crypto";
import pool from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        try {
          const email = credentials?.email;
          const password = credentials?.password;

          if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
          ) {
            return null;
          }

          const result = await pool.query(
            `SELECT
               users.id,
               users.name,
               users.email,
               account.password AS password_hash
             FROM users
             INNER JOIN account
               ON account."userId" = users.id
             WHERE LOWER(users.email) = LOWER($1)
               AND account."providerId" = 'credential'
             LIMIT 1`,
            [email.trim()],
          );

          const user = result.rows[0];

          if (!user?.password_hash) {
            return null;
          }

          const isValid = await verifyPassword({
            hash: user.password_hash,
            password,
          });

          if (!isValid) {
            return null;
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
          };
        } catch (error) {
          console.error("Authentication error:", error);
          return null;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
      }

      return session;
    },
  },

  pages: {
    signIn: "/sign-in",
  },
});
