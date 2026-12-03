"use server"

import prisma from "@/lib/prisma"
import { MatchStage, MatchStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"

/**
 * Generates group stage matches for a given sport using Round Robin (Single Leg).
 * @param sportId The ID of the sport
 * @param groupsData Record where key is group name (e.g., "A") and value is array of team IDs
 */
export async function generateGroupFixture(
    sportId: string,
    groupsData: Record<string, string[]>
) {
    try {
        const matchesToCreate: any[] = []

        // Iterate over each group
        for (const [groupName, teamIds] of Object.entries(groupsData)) {
            // Validate team count
            if (teamIds.length < 2) continue

            // Round Robin (All vs All - Single Leg)
            // Loop through all unique pairs
            for (let i = 0; i < teamIds.length; i++) {
                for (let j = i + 1; j < teamIds.length; j++) {
                    const homeTeamId = teamIds[i]
                    const visitorTeamId = teamIds[j]

                    matchesToCreate.push({
                        sportId,
                        groupName,
                        stage: MatchStage.GROUP_STAGE,
                        status: MatchStatus.PENDING,
                        homeTeamId,
                        visitorTeamId,
                        date: new Date(), // Placeholder date, admin must update
                        location: "Por definir"
                    })
                }
            }
        }

        if (matchesToCreate.length === 0) {
            return { success: false, message: "No se generaron partidos. Verifica que los grupos tengan al menos 2 equipos." }
        }

        // Batch create matches
        await prisma.match.createMany({
            data: matchesToCreate
        })

        revalidatePath("/admin/fixtures")
        revalidatePath("/admin/generator")

        return {
            success: true,
            message: `Se generaron ${matchesToCreate.length} partidos correctamente.`,
            count: matchesToCreate.length
        }

    } catch (error) {
        console.error("Error generating fixture:", error)
        return { success: false, message: "Error al generar el fixture." }
    }
}
