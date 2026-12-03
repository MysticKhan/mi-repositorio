"use server"

import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { processMatchResult } from "./submit-result"

// Schema for Team Match Results
const createMatchResultSchema = z.object({
    matchId: z.string().min(1, "El partido es requerido"),
    localScore: z.coerce.number().min(0, "El puntaje no puede ser negativo"),
    visitorScore: z.coerce.number().min(0, "El puntaje no puede ser negativo"),
    isWalkover: z.boolean().optional()
})

// Schema for Individual Event Results
const createIndividualResultSchema = z.object({
    matchId: z.string().min(1, "El evento es requerido"),
    organizationId: z.string().min(1, "La organización es requerida"),
    athleteName: z.string().min(3, "El nombre del atleta es requerido"),
    position: z.coerce.number().min(1, "La posición debe ser mayor a 0"),
    points: z.coerce.number().min(0, "Los puntos no pueden ser negativos"),
})

export type CreateMatchResultInput = z.infer<typeof createMatchResultSchema>
export type CreateIndividualResultInput = z.infer<typeof createIndividualResultSchema>

export async function createMatchResult(data: CreateMatchResultInput) {
    console.log("createMatchResult started with data:", data)
    try {
        const session = await auth()
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
            return { success: false, error: "No autorizado" }
        }

        const validatedData = createMatchResultSchema.parse(data)

        // Use the Core Logic Engine action
        const result = await processMatchResult(
            validatedData.matchId,
            validatedData.localScore,
            validatedData.visitorScore,
            validatedData.isWalkover
        )

        if (result.error) {
            return { success: false, error: result.error }
        }

        return { success: true }
    } catch (error) {
        console.error("createMatchResult Error:", error)
        return { success: false, error: "Error al registrar resultado del partido: " + (error as Error).message }
    }
}

export async function createIndividualResult(data: CreateIndividualResultInput) {
    console.log("createIndividualResult started with data:", data)
    try {
        const session = await auth()
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false, error: "No autorizado" }

        const validatedData = createIndividualResultSchema.parse(data)

        // Check if position is already taken
        const existingPosition = await prisma.individualResult.findFirst({
            where: {
                matchId: validatedData.matchId,
                position: validatedData.position,
            },
        })

        if (existingPosition) {
            return { success: false, error: `Ya existe un registro para la posición #${validatedData.position}` }
        }

        // Check if podium is full (max 3 results)
        const totalResults = await prisma.individualResult.count({
            where: { matchId: validatedData.matchId },
        })

        if (totalResults >= 3) {
            return { success: false, error: "Ya se han registrado los 3 puestos del podio. No se pueden agregar más resultados." }
        }

        await prisma.$transaction([
            prisma.individualResult.create({
                data: {
                    matchId: validatedData.matchId,
                    organizationId: validatedData.organizationId,
                    athleteName: validatedData.athleteName,
                    position: validatedData.position,
                    pointsAwarded: validatedData.points,
                },
            }),
            prisma.organization.update({
                where: { id: validatedData.organizationId },
                data: { totalPoints: { increment: validatedData.points } },
            }),
            // Create General Score Log for tracking
            prisma.generalScoreLog.create({
                data: {
                    organizationId: validatedData.organizationId,
                    points: validatedData.points,
                    reason: `Individual Result - Pos ${validatedData.position}` // Should be more specific if possible
                }
            })
        ])

        console.log("createIndividualResult: Transaction successful")
        revalidatePath("/admin/results")
        revalidatePath("/fixture")
        revalidatePath("/")
        return { success: true }
    } catch (error) {
        console.error("createIndividualResult Error:", error)
        return { success: false, error: "Error al registrar resultado individual: " + (error as Error).message }
    }
}

export async function getRecentResults() {
    try {
        const matches = await prisma.match.findMany({
            where: {
                status: 'FINISHED'
            },
            take: 10,
            orderBy: { updatedAt: "desc" },
            include: {
                sport: true,
                homeTeam: true,
                visitorTeam: true,
            },
        })

        const individualResults = await prisma.individualResult.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            include: {
                match: { include: { sport: true } },
                organization: true,
            },
        })

        // Combine and sort
        const allResults = [
            ...matches.map(r => ({ ...r, type: "MATCH" as const })),
            ...individualResults.map(r => ({ ...r, type: "INDIVIDUAL" as const })),
        ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

        return { success: true, data: allResults }
    } catch (error) {
        return { success: false, error: "Error al obtener resultados" }
    }
}

export async function deleteResult(id: string, type: "MATCH" | "INDIVIDUAL") {
    try {
        const session = await auth()
        if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) return { success: false, error: "No autorizado" }

        if (type === "MATCH") {
            // For matches, we don't delete the match, we just reset the score and status?
            // Or if it was a result entry, maybe we just reset it.
            // But the user asked to "delete result".
            // If we delete the match, we lose the fixture.
            // We should probably just reset the match to PENDING and clear scores.

            const match = await prisma.match.findUnique({ where: { id } })
            if (!match) return { success: false, error: "Partido no encontrado" }

            await prisma.match.update({
                where: { id },
                data: {
                    status: 'PENDING',
                    homeScore: null,
                    visitorScore: null,
                    isWalkover: false
                }
            })

            // Note: We are NOT reverting points here because points are calculated on the fly or stored in GeneralTable?
            // If points were stored in Organization.totalPoints, we should revert them.
            // But `processMatchResult` didn't update Organization.totalPoints for matches!
            // Wait, `createMatchResult` (legacy) DID update points.
            // `processMatchResult` (new) DOES NOT update points yet.
            // The General Table Engine handles points.
            // So we don't need to decrement points here for matches if we rely on the engine.
            // BUT, `createIndividualResult` DOES update points.

        } else {
            const result = await prisma.individualResult.findUnique({ where: { id } })
            if (!result) return { success: false, error: "Resultado no encontrado" }

            await prisma.$transaction([
                prisma.individualResult.delete({ where: { id } }),
                prisma.organization.update({
                    where: { id: result.organizationId },
                    data: { totalPoints: { decrement: result.pointsAwarded } },
                }),
                // Also delete log?
                prisma.generalScoreLog.deleteMany({
                    where: {
                        organizationId: result.organizationId,
                        points: result.pointsAwarded,
                        reason: `Individual Result - Pos ${result.position}`
                    }
                })
            ])
        }

        revalidatePath("/admin/results")
        revalidatePath("/")
        return { success: true }
    } catch (error) {
        return { success: false, error: "Error al eliminar resultado" }
    }
}
