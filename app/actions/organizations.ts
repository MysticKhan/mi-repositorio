"use server"

import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { OrganizationType } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { z } from "zod"

// Schema de validación para crear organización
const createOrganizationSchema = z.object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    shortName: z.string().optional(),
    logoUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
    type: z.nativeEnum(OrganizationType, {
        errorMap: () => ({ message: "Tipo de organización inválido" }),
    }),
})

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>

export async function createOrganization(data: CreateOrganizationInput) {
    try {
        // 1. Verificar que el usuario esté autenticado y sea ADMIN
        const session = await auth()

        if (!session || !session.user) {
            return {
                success: false,
                error: "No autenticado. Debes iniciar sesión.",
            }
        }

        if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
            return {
                success: false,
                error: "No autorizado. Solo los administradores pueden crear organizaciones.",
            }
        }

        // 2. Validar los datos
        const validatedData = createOrganizationSchema.parse(data)

        // 3. Verificar que no exista una organización con el mismo nombre
        const existingOrg = await prisma.organization.findUnique({
            where: { name: validatedData.name },
        })

        if (existingOrg) {
            return {
                success: false,
                error: "Ya existe una organización con ese nombre.",
            }
        }

        // 4. Crear la organización
        const organization = await prisma.organization.create({
            data: {
                name: validatedData.name,
                shortName: validatedData.shortName || null,
                logoUrl: validatedData.logoUrl || null,
                type: validatedData.type,
                totalPoints: 0,
            },
        })

        // 5. Revalidar las rutas para actualizar los datos
        revalidatePath("/admin/organizations")
        revalidatePath("/")

        return {
            success: true,
            data: organization,
        }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                error: error.errors[0].message,
            }
        }

        console.error("Error al crear organización:", error)
        return {
            success: false,
            error: "Ocurrió un error al crear la organización.",
        }
    }
}

// Obtener todas las organizaciones
export async function getOrganizations() {
    try {
        const organizations = await prisma.organization.findMany({
            orderBy: { totalPoints: "desc" },
        })

        return {
            success: true,
            data: organizations,
        }
    } catch (error) {
        console.error("Error al obtener organizaciones:", error)
        return {
            success: false,
            error: "Error al obtener las organizaciones",
            data: [],
        }
    }
}

// Eliminar organización (solo ADMIN)
export async function deleteOrganization(id: string) {
    try {
        const session = await auth()

        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return {
                success: false,
                error: "No autorizado",
            }
        }

        await prisma.organization.delete({
            where: { id },
        })

        revalidatePath("/admin/organizations")
        revalidatePath("/")

        return {
            success: true,
        }
    } catch (error) {
        console.error("Error al eliminar organización:", error)
        return {
            success: false,
            error: "Error al eliminar la organización",
        }
    }
}

// Actualizar organización (solo ADMIN)
export async function updateOrganization(id: string, data: CreateOrganizationInput) {
    try {
        const session = await auth()

        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return {
                success: false,
                error: "No autorizado",
            }
        }

        // Validar los datos
        const validatedData = createOrganizationSchema.parse(data)

        // Verificar que no exista otra organización con el mismo nombre
        const existingOrg = await prisma.organization.findFirst({
            where: {
                name: validatedData.name,
                NOT: { id }
            },
        })

        if (existingOrg) {
            return {
                success: false,
                error: "Ya existe otra organización con ese nombre.",
            }
        }

        // Actualizar la organización
        const organization = await prisma.organization.update({
            where: { id },
            data: {
                name: validatedData.name,
                shortName: validatedData.shortName || null,
                logoUrl: validatedData.logoUrl || null,
                type: validatedData.type,
            },
        })

        revalidatePath("/admin/organizations")
        revalidatePath("/")

        return {
            success: true,
            data: organization,
        }
    } catch (error) {
        if (error instanceof z.ZodError) {
            return {
                success: false,
                error: error.errors[0].message,
            }
        }

        console.error("Error al actualizar organización:", error)
        return {
            success: false,
            error: "Error al actualizar la organización",
        }
    }
}

