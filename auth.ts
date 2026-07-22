import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export const { handlers, signIn, signOut, auth } = NextAuth({

  providers: [

    CredentialsProvider({

      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email"
        },
        password: {
          label: "Password",
          type: "password"
        }
      },

      async authorize(credentials) {

        if (!credentials?.email || !credentials?.password) {
          console.log("Credentials missing");
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;

        console.log("EMAIL:", email);

        const user = await prisma.user.findUnique({
          where: {
            email
          }
        });

        console.log("USER:", user);

        if (!user) {
          console.log("User not found");
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          password,
          user.passwordHash
        );

        console.log("PASSWORD VALID:", isValidPassword);

        if (!isValidPassword) {
          console.log("Password does not match");
          return null;
        }

        console.log("Login Successful");

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          workspaceId: user.workspaceId
        };

      }

    })

  ],

  session: {
    strategy: "jwt"
  },

  callbacks: {

    async jwt({ token, user }) {

      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.workspaceId = user.workspaceId;
      }

      return token;

    },

    async session({ session, token }) {

      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.workspaceId = token.workspaceId as string;
      }

      return session;

    }

  },

  pages: {
    signIn: "/login"
  }

});