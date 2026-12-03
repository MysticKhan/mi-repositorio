"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"

/**
 * Get whether the bracket should be visible to the public
 */
export async function getBracketVisibility(): Promise<boolean> {
    try {
        const setting = await prisma.systemSettings.findUnique({
            where: { key: "showBracket" }
        })
        
        return setting?.value === "true"
    } catch (error) {
        console.error("Error getting bracket visibility:", error)
        return false
    }
}

/**
 * Toggle the bracket visibility (admin only)
 */
export async function toggleBracketVisibility(show: boolean) {
    try {
        const session = await auth()
        
        if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) {
            return { success: false, error: "No autorizado" }
        }

        await prisma.systemSettings.upsert({
            where: { key: "showBracket" },
            update: { value: String(show) },
            create: {
                key: "showBracket",
                value: String(show)
            }
        })

        revalidatePath("/")
        revalidatePath("/bracket")
        revalidatePath("/admin/dashboard")

        return { success: true }
    } catch (error) {
        console.error("Error toggling bracket visibility:", error)
        return { success: false, error: "Error al actualizar la configuración" }
    }
}
