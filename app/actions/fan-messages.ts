"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const createMessageSchema = z.object({
    author: z.string().min(2),
    text: z.string().min(2).max(100),
    amount: z.number().optional(),
})

export async function createFanMessage(data: z.infer<typeof createMessageSchema>) {
    console.log("[DEBUG] createFanMessage called with:", data)
    const session = await auth()

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        console.log("[DEBUG] Unauthorized access attempt")
        return { success: false, error: "No autorizado" }
    }

    const validated = createMessageSchema.safeParse(data)
    if (!validated.success) {
        console.log("[DEBUG] Validation failed:", validated.error)
        return { success: false, error: "Datos inválidos" }
    }

    try {
        console.log("[DEBUG] Attempting to create in DB...")
        const result = await prisma.fanMessage.create({
            data: {
                author: validated.data.author,
                text: validated.data.text,
                amount: validated.data.amount ? validated.data.amount : undefined,
                active: true
            }
        })
        console.log("[DEBUG] Creation successful:", result)
        revalidatePath("/")
        revalidatePath("/admin/messages")
        return { success: true }
    } catch (error) {
        console.error("[DEBUG] Database error:", error)
        return { success: false, error: "Error al crear mensaje: " + (error as Error).message }
    }
}

export async function updateFanMessage(id: number, data: z.infer<typeof createMessageSchema>) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        return { success: false, error: "No autorizado" }
    }

    const validated = createMessageSchema.safeParse(data)
    if (!validated.success) {
        return { success: false, error: "Datos inválidos" }
    }

    try {
        await prisma.fanMessage.update({
            where: { id },
            data: {
                author: validated.data.author,
                text: validated.data.text,
                amount: validated.data.amount ? validated.data.amount : undefined,
            }
        })
        revalidatePath("/")
        revalidatePath("/admin/messages")
        return { success: true }
    } catch (error) {
        return { success: false, error: "Error al actualizar mensaje" }
    }
}

export async function toggleFanMessage(id: number, active: boolean) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false }

    try {
        await prisma.fanMessage.update({
            where: { id },
            data: { active }
        })
        revalidatePath("/")
        revalidatePath("/admin/messages")
        return { success: true }
    } catch (error) {
        return { success: false }
    }
}

export async function deleteFanMessage(id: number) {
    const session = await auth()
    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false }

    try {
        await prisma.fanMessage.delete({ where: { id } })
        revalidatePath("/")
        revalidatePath("/admin/messages")
        return { success: true }
    } catch (error) {
        return { success: false }
    }
}

export async function getFanMessages() {
    try {
        return await prisma.fanMessage.findMany({
            orderBy: { createdAt: 'desc' }
        })
    } catch (error) {
        return []
    }
}

export async function getActiveFanMessages() {
    try {
        return await prisma.fanMessage.findMany({
            where: { active: true },
            orderBy: { createdAt: 'desc' }
        })
    } catch (error) {
        return []
    }
}
