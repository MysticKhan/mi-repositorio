"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function deleteMatch(matchId: string) {
    try {
        // Get match details before deletion for the response message
        const match = await prisma.match.findUnique({
            where: { id: matchId },
            include: {
                homeTeam: {
                    select: { name: true, shortName: true }
                },
                visitorTeam: {
                    select: { name: true, shortName: true }
                }
            }
        })

        if (!match) {
            return {
                success: false,
                error: "El partido no existe"
            }
        }

        // Check if match has results (prevent deletion of finished matches)
        if (match.status === "FINISHED") {
            return {
                success: false,
                error: "No se puede eliminar un partido finalizado con resultados"
            }
        }

        // Delete the match
        await prisma.match.delete({
            where: { id: matchId }
        })

        revalidatePath("/admin/finals")

        const homeTeamName = match.homeTeam?.shortName || match.homeTeam?.name || "TBD"
        const visitorTeamName = match.visitorTeam?.shortName || match.visitorTeam?.name || "TBD"

        return {
            success: true,
            message: `Partido eliminado: ${homeTeamName} vs ${visitorTeamName}`
        }
    } catch (error) {
        console.error("Error deleting match:", error)
        return {
            success: false,
            error: "Error al eliminar el partido"
        }
    }
}
