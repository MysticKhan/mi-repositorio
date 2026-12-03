"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { MatchStage, MatchStatus } from "@prisma/client"

export async function createManualMatch(
    sportId: string,
    stage: MatchStage,
    homeTeamId: string,
    visitorTeamId: string
) {
    try {
        // Validate that teams exist and have participated in this sport
        const [homeTeam, visitorTeam] = await Promise.all([
            prisma.organization.findFirst({
                where: {
                    id: homeTeamId,
                    OR: [
                        {
                            homeMatches: {
                                some: {
                                    sportId
                                }
                            }
                        },
                        {
                            visitorMatches: {
                                some: {
                                    sportId
                                }
                            }
                        }
                    ]
                }
            }),
            prisma.organization.findFirst({
                where: {
                    id: visitorTeamId,
                    OR: [
                        {
                            homeMatches: {
                                some: {
                                    sportId
                                }
                            }
                        },
                        {
                            visitorMatches: {
                                some: {
                                    sportId
                                }
                            }
                        }
                    ]
                }
            })
        ])

        if (!homeTeam) {
            return {
                success: false,
                error: "El equipo local no está inscrito en este deporte"
            }
        }

        if (!visitorTeam) {
            return {
                success: false,
                error: "El equipo visitante no está inscrito en este deporte"
            }
        }

        if (homeTeamId === visitorTeamId) {
            return {
                success: false,
                error: "Un equipo no puede jugar contra sí mismo"
            }
        }

        // Create the match
        const match = await prisma.match.create({
            data: {
                sportId,
                stage,
                status: MatchStatus.PENDING,
                homeTeamId,
                visitorTeamId,
                date: new Date(),
                location: "Por definir",
                groupName: stage
            },
            include: {
                homeTeam: true,
                visitorTeam: true
            }
        })

        revalidatePath("/admin/finals")

        return {
            success: true,
            message: `Partido creado: ${homeTeam.name} vs ${visitorTeam.name}`,
            match
        }
    } catch (error) {
        console.error("Error creating manual match:", error)
        return {
            success: false,
            error: "Error al crear el partido"
        }
    }
}
