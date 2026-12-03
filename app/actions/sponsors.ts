"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"

// Debug logging helper
const debug = (msg: string, data?: any) => {
    if (data !== undefined) {
        console.log(`[DEBUG] ${msg}:`, data)
    } else {
        console.log(`[DEBUG] ${msg}`)
    }
}

const createSponsorSchema = z.object({
    name: z.string().min(2),
    logoUrl: z.string().url(),
    linkUrl: z.string().url().optional().or(z.literal("")),
    placement: z.enum(["TOP", "FOOTER", "POPUP"]),
})

export async function createSponsor(data: z.infer<typeof createSponsorSchema>) {
    console.log("[DEBUG] createSponsor called with:", data)
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        return { success: false, error: "No autorizado" }
    }

    const validated = createSponsorSchema.safeParse(data)
    if (!validated.success) {
        console.log("[DEBUG] Validation failed:", validated.error)
        return { success: false, error: "Datos inválidos" }
    }

    try {
        console.log("[DEBUG] Creating sponsor in DB...")
        const result = await prisma.sponsor.create({
            data: {
                ...validated.data,
                active: true
            }
        })
        console.log("[DEBUG] Sponsor created successfully:", result)
        revalidatePath("/")
        revalidatePath("/admin/sponsors")
        return { success: true }
    } catch (error) {
        console.error("[DEBUG] Sponsor DB error:", error)
        return { success: false, error: "Error al crear sponsor: " + (error as Error).message }
    }
}

export async function updateSponsor(id: string, data: z.infer<typeof createSponsorSchema>) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        return { success: false, error: "No autorizado" }
    }

    const validated = createSponsorSchema.safeParse(data)
    if (!validated.success) {
        return { success: false, error: "Datos inválidos" }
    }

    try {
        await prisma.sponsor.update({
            where: { id },
            data: {
                ...validated.data
            }
        })
        revalidatePath("/")
        revalidatePath("/admin/sponsors")
        return { success: true }
    } catch (error) {
        return { success: false, error: "Error al actualizar sponsor" }
    }
}

export async function toggleSponsor(id: string, active: boolean) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false }

    try {
        await prisma.sponsor.update({
            where: { id },
            data: { active }
        })
        revalidatePath("/")
        revalidatePath("/admin/sponsors")
        return { success: true }
    } catch (error) {
        return { success: false }
    }
}

export async function deleteSponsor(id: string) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false }

    try {
        await prisma.sponsor.delete({ where: { id } })
        revalidatePath("/")
        revalidatePath("/admin/sponsors")
        return { success: true }
    } catch (error) {
        return { success: false }
    }
}

export async function getSponsors() {
    try {
        return await prisma.sponsor.findMany({
            orderBy: { createdAt: 'desc' }
        })
    } catch (error) {
        return []
    }
}

export async function getActiveSponsors() {
    try {
        return await prisma.sponsor.findMany({
            where: { active: true },
            orderBy: { createdAt: 'desc' }
        })
    } catch (error) {
        return []
    }
}
