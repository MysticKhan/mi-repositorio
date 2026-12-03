"use server"

import prisma from "@/lib/prisma"
import { MatchStage } from "@prisma/client"
import { auth } from "@/lib/auth"

/**
 * Fixes existing semifinals to connect them to third place matches
 * This is needed for matches created before the loserGoesToMatchId feature was implemented
 */
export async function fixThirdPlaceConnections() {
    try {
        const session = await auth()
        if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) {
            return { success: false, error: "No autorizado" }
        }

        // Get all sports
        const sports = await prisma.sport.findMany()

        let fixedCount = 0

        for (const sport of sports) {
            // Find third place match for this sport
            const thirdPlaceMatch = await prisma.match.findFirst({
                where: {
                    sportId: sport.id,
                    stage: MatchStage.THIRD_PLACE
                }
            })

            if (!thirdPlaceMatch) continue

            // Find all semifinals for this sport
            const semifinals = await prisma.match.findMany({
                where: {
                    sportId: sport.id,
                    stage: MatchStage.SEMI_FINAL
                }
            })

            // Update each semifinal to connect to third place match
            for (const semi of semifinals) {
                if (!semi.loserGoesToMatchId) {
                    await prisma.match.update({
                        where: { id: semi.id },
                        data: {
                            loserGoesToMatchId: thirdPlaceMatch.id
                        }
                    })
                    fixedCount++
                }
            }
        }

        return {
            success: true,
            message: `Se corrigieron ${fixedCount} semifinales para conectar con tercer puesto`
        }

    } catch (error) {
        console.error("Error fixing third place connections:", error)
        return { success: false, error: "Error al corregir conexiones" }
    }
}
