"use server"

import { z } from "zod"
import { redirect } from "next/navigation"

// Schema is kept just to avoid breaking imports if any, but logic is disabled
const RegisterSchema = z.object({
    name: z.string(),
    email: z.string(),
    password: z.string(),
})

export async function registerUser(prevState: any, formData: FormData) {
    return {
        message: "El registro público está deshabilitado.",
        errors: {},
        inputs: {}
    }
}

export async function logout() {
    const { signOut } = await import("@/lib/auth")
    await signOut({ redirectTo: "/auth/login" })
}
