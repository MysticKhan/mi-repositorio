'use server'

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { MatchStatus, MatchStage } from "@prisma/client"
import { generateKnockoutStage } from "./transition-engine"

export async function processMatchResult(
    matchId: string,
    homeScore: number,
    visitorScore: number,
    isWalkover: boolean = false,
    walkoverWinnerId?: string
) {
    try {
        // 1. Get Match Info
        const match = await prisma.match.findUnique({
            where: { id: matchId },
            include: { sport: true }
        })

        if (!match) {
            return { success: false, error: "Match not found" }
        }

        // 2. Apply W.O. Logic if needed
        let finalHomeScore = homeScore
        let finalVisitorScore = visitorScore

        if (isWalkover && walkoverWinnerId) {
            // Get default W.O. score based on sport
            const sportName = match.sport.name.toLowerCase()
            let woScore = 1 // Default

            if (sportName.includes("futsal") || sportName.includes("fútbol")) {
                woScore = 2
            } else if (sportName.includes("volley") || sportName.includes("basket")) {
                woScore = 10
            } else if (sportName.includes("handball")) {
                woScore = 5
            }

            // Assign correct scores based on winner
            if (walkoverWinnerId === match.homeTeamId) {
                finalHomeScore = woScore
                finalVisitorScore = 0
            } else if (walkoverWinnerId === match.visitorTeamId) {
                finalHomeScore = 0
                finalVisitorScore = woScore
            }
        }

        // 3. Update Match
        const updatedMatch = await prisma.match.update({
            where: { id: matchId },
            data: {
                homeScore: finalHomeScore,
                visitorScore: finalVisitorScore,
                isWalkover,
                status: MatchStatus.FINISHED
            }
        })

        // 4. Recursive Propagation for WINNER (If this match feeds into another)
        if (updatedMatch.winnerGoesToMatchId) {
            const winnerId = finalHomeScore > finalVisitorScore ? updatedMatch.homeTeamId : updatedMatch.visitorTeamId

            if (winnerId) {
                const updateData: any = {}
                if (updatedMatch.winnerGoesToSlot === 'HOME') updateData.homeTeamId = winnerId
                if (updatedMatch.winnerGoesToSlot === 'VISITOR') updateData.visitorTeamId = winnerId

                await prisma.match.update({
                    where: { id: updatedMatch.winnerGoesToMatchId },
                    data: updateData
                })
            }
        }

        // 5. Recursive Propagation for LOSER (Third Place match)
        if (updatedMatch.loserGoesToMatchId) {
            const loserId = finalHomeScore > finalVisitorScore ? updatedMatch.visitorTeamId : updatedMatch.homeTeamId

            if (loserId) {
                // Get the third place match to determine which slot to fill
                const thirdPlaceMatch = await prisma.match.findUnique({
                    where: { id: updatedMatch.loserGoesToMatchId }
                })

                if (thirdPlaceMatch) {
                    // Fill the first available slot (HOME if empty, otherwise VISITOR)
                    const updateData: any = {}
                    if (!thirdPlaceMatch.homeTeamId) {
                        updateData.homeTeamId = loserId
                    } else if (!thirdPlaceMatch.visitorTeamId) {
                        updateData.visitorTeamId = loserId
                    }

                    if (Object.keys(updateData).length > 0) {
                        await prisma.match.update({
                            where: { id: updatedMatch.loserGoesToMatchId },
                            data: updateData
                        })
                    }
                }
            }
        }

        // 6. Check for Group Stage Completion
        if (updatedMatch.stage === MatchStage.GROUP_STAGE) {
            const pendingMatches = await prisma.match.count({
                where: {
                    sportId: match.sportId,
                    stage: MatchStage.GROUP_STAGE,
                    status: { not: MatchStatus.FINISHED }
                }
            })

            if (pendingMatches === 0) {
                // Trigger Transition Engine
                await generateKnockoutStage(match.sportId)
            }
        }

        revalidatePath('/admin/results')
        revalidatePath('/fixture')
        revalidatePath('/standings')
        return { success: true }

    } catch (error) {
        console.error("Error processing match result:", error)
        return { success: false, error: "Failed to process result" }
    }
}
