import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    pages: {
        signIn: "/auth/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            const isOnAdmin = nextUrl.pathname.startsWith("/admin")

            console.log("[Auth Debug] Path:", nextUrl.pathname)
            console.log("[Auth Debug] IsLoggedIn:", isLoggedIn)
            console.log("[Auth Debug] User Role:", auth?.user?.role)

            if (isOnAdmin) {
                // Require any admin role for /admin routes
                const allowedRoles = ["ADMIN", "SUPER_ADMIN", "ORGANIZER"]
                if (isLoggedIn && allowedRoles.includes(auth?.user?.role as string)) {
                    console.log("[Auth Debug] Access Granted to Admin")
                    return true
                }
                console.log("[Auth Debug] Access Denied to Admin")
                return false // Redirect unauthenticated or non-admin users to login page
            }
            return true
        },
        jwt({ token, user }) {
            if (user) {
                console.log("[Auth Debug] JWT Callback - User:", user.email, "Role:", (user as any).role)
                token.id = user.id
                token.role = (user as any).role
            }
            return token
        },
        session({ session, token }) {
            if (token && session.user) {
                console.log("[Auth Debug] Session Callback - Token Role:", token.role)
                session.user.id = token.id as string
                session.user.role = token.role as any
            }
            return session
        },
    },
    providers: [], // Configured in auth.ts
    secret: process.env.NEXTAUTH_SECRET || "copa-unc-secret-key-2024",
} satisfies NextAuthConfig
