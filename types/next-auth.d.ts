import NextAuth from "next-auth"

declare module "next-auth" {
    interface Session {
        user: {
            id: string
            email: string
            name?: string | null
            role: "ADMIN" | "USER" | "SUPER_ADMIN" | "ORGANIZER"
        }
    }

    interface User {
        role: "ADMIN" | "USER" | "SUPER_ADMIN" | "ORGANIZER"
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string
        role: "ADMIN" | "USER" | "SUPER_ADMIN" | "ORGANIZER"
    }
}
