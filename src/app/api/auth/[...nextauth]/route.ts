import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/prisma";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        // Check if user exists by email
        let dbUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        if (!dbUser) {
          // Create new user from Google
          const username = user.email!.split("@")[0] + "_gg";
          const randomPass = randomUUID().slice(0, 8);
          dbUser = await prisma.user.create({
            data: {
              username,
              email: user.email!,
              displayName: user.name || username,
              avatar: user.image || null,
              passwordHash: await bcrypt.hash(randomPass, 10),
              role: "USER",
              balance: 0,
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, account, user }) {
      if (account?.provider === "google" && user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        if (dbUser) {
          token.userId = dbUser.id;
          token.role = dbUser.role;
          token.username = dbUser.username;
          token.balance = dbUser.balance;
          token.displayName = dbUser.displayName;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session as any).userId = token.userId;
        (session as any).role = token.role;
        (session as any).username = token.username;
        (session as any).balance = token.balance;
        (session as any).displayName = token.displayName;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
