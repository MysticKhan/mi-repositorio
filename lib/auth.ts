import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"
import { authConfig } from "@/auth.config"

import { logToFile } from "@/lib/server-logger"

export const { handlers, signIn, signOut, auth } = NextAuth({
    ...authConfig,
    // adapter: PrismaAdapter(prisma) as any,
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET || "copa-unc-secret-key-2024",
    trustHost: true,
    debug: true,
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                try {
                    logToFile(`[Authorize] Attempting login for: ${credentials?.email}`)

                    if (!credentials?.email || !credentials?.password) {
                        logToFile("[Authorize] Missing credentials")
                        throw new Error("Email y contraseña son requeridos")
                    }

                    const email = (credentials.email as string).trim()
                    const password = (credentials.password as string).trim()

                    logToFile(`[Authorize] Querying DB for: ${email}`)

                    // Add 5s timeout to DB query
                    const user = await Promise.race([
                        prisma.user.findUnique({
                            where: { email },
                        }),
                        new Promise<null>((_, reject) =>
                            setTimeout(() => reject(new Error('DB Query Timeout')), 5000)
                        )
                    ]) as any

                    logToFile(`[Authorize] DB Query result: ${user ? 'Found' : 'Not Found'}`)

                    if (!user) {
                        logToFile(`[Authorize] User not found: ${credentials.email}`)
                        throw new Error("Credenciales inválidas")
                    }

                    if (!user.password) {
                        logToFile(`[Authorize] User has no password set: ${credentials.email}`)
                        throw new Error("Credenciales inválidas")
                    }

                    const isPasswordValid = await bcrypt.compare(
                        password,
                        user.password
                    )

                    if (!isPasswordValid) {
                        logToFile(`[Authorize] Invalid password for: ${credentials.email}`)
                        throw new Error("Credenciales inválidas")
                    }

                    logToFile(`[Authorize] Login successful: ${user.email} (${user.role})`)

                    return {
                        id: user.id,
                        email: user.email,
                        name: user.name,
                        role: user.role,
                    }
                } catch (error) {
                    logToFile(`[Authorize] Error: ${(error as Error).message}`)
                    throw error
                }
            },
        }),
    ],
})
