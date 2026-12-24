import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "@/server/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/admin" },
  session: { strategy: "jwt", maxAge: 8 * 3600 },
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize({ email, password }) {
        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          Buffer.byteLength(password) > 72
        )
          return null;
        const admins = db.portfolioAdmin;
        const now = new Date();
        await admins.updateMany({
          where: { id: 1, windowStart: { lt: new Date(+now - 600000) } },
          data: { windowStart: now, attempts: 0 },
        });
        const result = await admins.updateMany({
          where: { id: 1, attempts: { lt: 10 } },
          data: { attempts: { increment: 1 } },
        });
        if (!result.count) return null;
        const user = await admins.findUnique({ where: { id: 1 } });
        if (
          !user ||
          !(await compare(password, user.passwordHash)) ||
          email.trim().toLowerCase() !== user.email
        )
          return null;
        await admins.update({ where: { id: 1 }, data: { attempts: 0 } });
        return { id: String(user.id), email: user.email };
      },
    }),
  ],
});
