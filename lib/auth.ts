import GoogleProvider from "next-auth/providers/google"
import FacebookProvider from "next-auth/providers/facebook"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { NextAuthOptions } from "next-auth"
import bcrypt from "bcryptjs"
import prisma from "./prisma"

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),

    session: {
        strategy: "jwt",
    },

    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: true,
        }),

        FacebookProvider({
            clientId: process.env.FACEBOOK_CLIENT_ID!,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: true,
        }),

        CredentialsProvider({
            id: "credentials",
            name: "Email",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email dan password wajib diisi")
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email.toLowerCase().trim() },
                })

                // Same generic error whether the user doesn't exist or the
                // account has no password (OAuth-only) — avoids leaking
                // which emails are registered.
                if (!user || !user.password) {
                    throw new Error("Email atau password salah")
                }

                const isValid = await bcrypt.compare(credentials.password, user.password)
                if (!isValid) {
                    throw new Error("Email atau password salah")
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image,
                    role: user.role,
                }
            },
        }),
    ],

    pages: {
        signIn: "/login",
    },

    callbacks: {
        async jwt({ token, user, account, profile }) {
            if (user) {
                token.id = user.id
                token.role = (user as any).role

                if (account?.provider === "google") {
                    token.image = (profile as any)?.picture ?? null
                }

                if (account?.provider === "facebook") {
                    token.image = (profile as any)?.data?.url ?? null
                }

                if (!token.image) {
                    token.image = user.image ?? null
                }
            }

            // Re-fetch the role from the DB on every request, not just at
            // sign-in. Without this, a buyer who upgrades to seller (or gets
            // promoted/banned by an admin) keeps seeing their old role until
            // they log out and back in.
            if (token.id) {
                const dbUser = await prisma.user.findUnique({
                    where: { id: token.id as string },
                    select: { role: true },
                })
                if (dbUser) {
                    token.role = dbUser.role
                }
            }

            return token
        },

        async session({ session, token }) {
            return {
                ...session,
                user: {
                    ...session.user,
                    id: token.id as string,
                    role: token.role as string,
                    image: token.image as string | null,
                },
            }
        },
    },

    secret: process.env.NEXTAUTH_SECRET,
}