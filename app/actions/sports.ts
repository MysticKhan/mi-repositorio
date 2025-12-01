"use server"

import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { SportType } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const createSportSchema = z.object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    type: z.nativeEnum(SportType, {
        errorMap: () => ({ message: "Selecciona un tipo de deporte válido" }),
    }),
})

export type CreateSportInput = z.infer<typeof createSportSchema>

export async function createSport(data: CreateSportInput) {
    try {
        const session = await auth()

        if (!session || session.user.role !== "ADMIN") {
            return {
                success: false,
                error: "No autorizado",
            }
        }

        const validatedData = createSportSchema.parse(data)

        const existingSport = await prisma.sport.findUnique({
            where: { name: validatedData.name },
        })

        if (existingSport) {
            return {
                success: false,
                error: "Ya existe un deporte con este nombre",
            }
        }

        await prisma.sport.create({
            data: validatedData,
        })

        revalidatePath("/admin/sports")
        return { success: true }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                error: error.errors[0].message,
            }
        }
        return {
            success: false,
            error: "Error al crear el deporte",
        }
    }
}

export async function getSports() {
    try {
        const sports = await prisma.sport.findMany({
            orderBy: { name: "asc" },
        })
        return { success: true, data: sports }
    } catch (error) {
        return { success: false, error: "Error al obtener los deportes" }
    }
}

export async function deleteSport(id: string) {
    try {
        const session = await auth()

        if (!session || session.user.role !== "ADMIN") {
            return {
                success: false,
                error: "No autorizado",
            }
        }

        await prisma.sport.delete({
            where: { id },
        })

        revalidatePath("/admin/sports")
        return { success: true }
    } catch (error) {
        return {
            success: false,
            error: "Error al eliminar el deporte. Puede que tenga eventos asociados.",
        }
    }
}
