"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { Match, Sport, Organization, MatchStatus, MatchStage } from "@prisma/client"

const createEventSchema = z.object({
    title: z.string().optional(), // Match doesn't have title, maybe map to groupName or description?
    sportId: z.string().min(1),
    date: z.date(),
    location: z.string().min(3),
    participantIds: z.array(z.string()).optional(),
    groupName: z.string().optional(),
    stage: z.nativeEnum(MatchStage).optional().default(MatchStage.GROUP_STAGE),
    winnerGoesToMatchId: z.string().optional(),
    winnerGoesToSlot: z.enum(["HOME", "VISITOR"]).optional()
})

export async function createFixtureEvent(data: z.infer<typeof createEventSchema>) {
    const session = await auth()

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        return { success: false, error: "No autorizado" }
    }

    const validatedFields = createEventSchema.safeParse(data)

    if (!validatedFields.success) {
        return { success: false, error: "Datos inválidos" }
    }

    const { sportId, date, location, participantIds, groupName, stage, winnerGoesToMatchId, winnerGoesToSlot } = validatedFields.data

    try {
        // Determine Home and Visitor if provided
        let homeTeamId = undefined
        let visitorTeamId = undefined

        if (participantIds && participantIds.length >= 1) homeTeamId = participantIds[0]
        if (participantIds && participantIds.length >= 2) visitorTeamId = participantIds[1]

        await prisma.match.create({
            data: {
                sportId,
                date,
                location,
                groupName,
                stage,
                homeTeamId,
                visitorTeamId,
                status: MatchStatus.PENDING,
                winnerGoesToMatchId,
                winnerGoesToSlot
            }
        })

        revalidatePath("/admin/fixtures")
        revalidatePath("/fixture")
        revalidatePath("/")

        return { success: true }
    } catch (error) {
        console.error("Error creating match:", error)
        return { success: false, error: "Error al crear el partido" }
    }
}

export async function getTodaysMatches() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    try {
        const matches = await prisma.match.findMany({
            where: {
                date: {
                    gte: today,
                    lt: tomorrow
                }
            },
            include: {
                sport: true,
                homeTeam: true,
                visitorTeam: true
            },
            orderBy: {
                date: 'asc'
            }
        })

        // Serialize dates
        return matches.map(match => ({
            ...match,
            date: match.date.toISOString(),
            createdAt: match.createdAt.toISOString(),
            updatedAt: match.updatedAt.toISOString(),
            sport: {
                ...match.sport,
                createdAt: match.sport.createdAt.toISOString(),
                updatedAt: match.sport.updatedAt.toISOString()
            },
            homeTeam: match.homeTeam ? {
                ...match.homeTeam,
                createdAt: match.homeTeam.createdAt.toISOString(),
                updatedAt: match.homeTeam.updatedAt.toISOString()
            } : null,
            visitorTeam: match.visitorTeam ? {
                ...match.visitorTeam,
                createdAt: match.visitorTeam.createdAt.toISOString(),
                updatedAt: match.visitorTeam.updatedAt.toISOString()
            } : null
        }))
    } catch (error) {
        console.error("Error fetching matches:", error)
        return []
    }
}

export async function getFixtureEvents(filters?: {
    sportId?: string
    stage?: string
    group?: string
}) {
    try {
        // Build dynamic where clause based on filters
        const whereClause: any = {}

        if (filters?.sportId) {
            whereClause.sportId = filters.sportId
        }

        if (filters?.stage) {
            whereClause.stage = filters.stage
        }

        if (filters?.group) {
            // Match full group name format "Grupo A", "Grupo B", etc.
            whereClause.groupName = `Grupo ${filters.group}`
        }

        const matches = await prisma.match.findMany({
            where: whereClause,
            include: {
                sport: true,
                homeTeam: true,
                visitorTeam: true
            },
            orderBy: {
                date: 'asc' // Changed to ascending for chronological order
            }
        })

        return {
            data: matches.map(match => ({
                ...match,
                date: match.date.toISOString(),
                createdAt: match.createdAt.toISOString(),
                updatedAt: match.updatedAt.toISOString(),
                sport: {
                    ...match.sport,
                    createdAt: match.sport.createdAt.toISOString(),
                    updatedAt: match.sport.updatedAt.toISOString()
                },
                homeTeam: match.homeTeam ? {
                    ...match.homeTeam,
                    createdAt: match.homeTeam.createdAt.toISOString(),
                    updatedAt: match.homeTeam.updatedAt.toISOString()
                } : null,
                visitorTeam: match.visitorTeam ? {
                    ...match.visitorTeam,
                    createdAt: match.visitorTeam.createdAt.toISOString(),
                    updatedAt: match.visitorTeam.updatedAt.toISOString()
                } : null
            }))
        }
    } catch (error) {
        console.error("Error fetching matches:", error)
        return { data: [] }
    }
}

export async function deleteFixtureEvent(id: string) {
    const session = await auth()

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        return { success: false, error: "No autorizado" }
    }

    try {
        await prisma.match.delete({
            where: { id }
        })

        revalidatePath("/admin/fixtures")
        revalidatePath("/fixture")
        revalidatePath("/")

        return { success: true }
    } catch (error) {
        console.error("Error deleting match:", error)
        return { success: false, error: "Error al eliminar el partido" }
    }
}
