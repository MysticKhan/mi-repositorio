"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"

/**
 * Register or update a podium result for an individual sport
 * Uses UPSERT to prevent duplicates and ensure data consistency
 * Automatically recalculates general scores with dead heat rule
 */
export async function registerPodium(
    sportId: string,
    goldOrganizationId: string,
    silverOrganizationId: string,
    bronzeOrganizationId: string,
    goldAthleteName: string,
    silverAthleteName: string,
    bronzeAthleteName: string,
    gender: "MALE" | "FEMALE" | "MIXED",
    eventName?: string
) {
    try {
        const session = await auth()

        if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) {
            return { success: false, error: "No autorizado" }
        }

        // Get sport info
        const sport = await prisma.sport.findUnique({
            where: { id: sportId }
        })

        if (!sport) {
            return { success: false, error: "Deporte no encontrado" }
        }

        // 🔥 UPSERT: Crea o actualiza en una sola operación atómica
        // La restricción @@unique([sportId, gender]) garantiza que no haya duplicados
        await prisma.individualResult.upsert({
            where: {
                // Busca por la combinación única sportId + gender
                sportId_gender: {
                    sportId: sportId,
                    gender: gender
                }
            },
            update: {
                // Si existe, actualiza todos los campos
                goldOrganizationId,
                silverOrganizationId,
                bronzeOrganizationId,
                goldAthleteName,
                silverAthleteName,
                bronzeAthleteName,
                eventName
            },
            create: {
                // Si no existe, crea uno nuevo
                sportId,
                gender,
                goldOrganizationId,
                silverOrganizationId,
                bronzeOrganizationId,
                goldAthleteName,
                silverAthleteName,
                bronzeAthleteName,
                eventName
            }
        })

        // 🎯 Recalcula la tabla general COMPLETA para este deporte + género
        // Esto garantiza que los puntos siempre estén correctos incluso si se edita un podio
        await recalculateGeneralScores(sportId, sport.name, gender)

        revalidatePath('/admin/results')
        revalidatePath('/standings')
        revalidatePath('/')

        return { success: true, message: "Podio registrado correctamente" }

    } catch (error) {
        console.error("Error registering podium:", error)
        return { success: false, error: "Error al registrar el podio" }
    }
}

/**
 * Recalculate general scores for a sport + gender combination
 * This function:
 * 1. Gets all podiums for the sport + gender
 * 2. Calculates best medal per organization (dead heat rule)
 * 3. Deletes old score logs for this sport + gender
 * 4. Creates new score logs with correct points
 * 5. Recalculates total points for all affected organizations
 */
async function recalculateGeneralScores(sportId: string, sportName: string, gender: "MALE" | "FEMALE" | "MIXED") {
    // Get human-readable gender label
    const genderLabel = gender === "MALE" ? "Masculino" : gender === "FEMALE" ? "Femenino" : "Mixto"
    const reasonKey = `Medalla - ${sportName} ${genderLabel}`

    // 🔥 PASO 1: Eliminar TODOS los logs antiguos de este deporte + género
    // Esto garantiza que no queden puntos "fantasma" de podios editados
    const oldLogs = await prisma.generalScoreLog.findMany({
        where: { reason: reasonKey },
        select: { id: true, organizationId: true, points: true }
    })

    // Restar los puntos antiguos de cada organización
    for (const log of oldLogs) {
        await prisma.organization.update({
            where: { id: log.organizationId },
            data: {
                totalPoints: {
                    decrement: log.points
                }
            }
        })
    }

    // Eliminar los logs antiguos
    await prisma.generalScoreLog.deleteMany({
        where: { reason: reasonKey }
    })

    // 🔥 PASO 2: Obtener todos los podios actuales de este deporte + género
    const allPodiums = await prisma.individualResult.findMany({
        where: {
            sportId: sportId,
            gender: gender
        }
    })

    // 🔥 PASO 3: Calcular el mejor puntaje por organización (Regla Punto Muerto)
    const orgPointsMap = new Map<string, number>()

    for (const podium of allPodiums) {
        // Oro = 100 puntos
        if (podium.goldOrganizationId) {
            const current = orgPointsMap.get(podium.goldOrganizationId) || 0
            orgPointsMap.set(podium.goldOrganizationId, Math.max(current, 100))
        }
        // Plata = 75 puntos
        if (podium.silverOrganizationId) {
            const current = orgPointsMap.get(podium.silverOrganizationId) || 0
            orgPointsMap.set(podium.silverOrganizationId, Math.max(current, 75))
        }
        // Bronce = 50 puntos
        if (podium.bronzeOrganizationId) {
            const current = orgPointsMap.get(podium.bronzeOrganizationId) || 0
            orgPointsMap.set(podium.bronzeOrganizationId, Math.max(current, 50))
        }
    }

    // 🔥 PASO 4: Crear nuevos logs y sumar puntos
    for (const [orgId, points] of orgPointsMap.entries()) {
        // Crear log de puntuación
        await prisma.generalScoreLog.create({
            data: {
                organizationId: orgId,
                points: points,
                reason: reasonKey
            }
        })

        // Sumar puntos a la organización
        await prisma.organization.update({
            where: { id: orgId },
            data: {
                totalPoints: {
                    increment: points
                }
            }
        })
    }
}

/**
 * Get all individual results for a sport
 */
export async function getIndividualResults(sportId: string) {
    try {
        const results = await prisma.individualResult.findMany({
            where: { sportId: sportId },
            include: {
                sport: true,
                goldOrganization: true,
                silverOrganization: true,
                bronzeOrganization: true
            },
            orderBy: [
                { gender: 'asc' },
                { createdAt: 'desc' }
            ]
        })

        return { success: true, data: results }
    } catch (error) {
        console.error("Error fetching individual results:", error)
        return { success: false, error: "Error al obtener resultados" }
    }
}

/**
 * Delete a podium result for an individual sport
 * Automatically recalculates general scores after deletion
 */
export async function deletePodium(podiumId: string) {
    try {
        const session = await auth()

        if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) {
            return { success: false, error: "No autorizado" }
        }

        // Get podium info before deleting
        const podium = await prisma.individualResult.findUnique({
            where: { id: podiumId },
            include: { sport: true }
        })

        if (!podium) {
            return { success: false, error: "Podio no encontrado" }
        }

        // Delete the podium
        await prisma.individualResult.delete({
            where: { id: podiumId }
        })

        // Recalculate scores for this sport + gender
        await recalculateGeneralScores(podium.sportId, podium.sport.name, podium.gender)

        revalidatePath('/admin/results')
        revalidatePath('/standings')
        revalidatePath('/')

        return { success: true, message: "Podio eliminado correctamente" }

    } catch (error) {
        console.error("Error deleting podium:", error)
        return { success: false, error: "Error al eliminar el podio" }
    }
}
