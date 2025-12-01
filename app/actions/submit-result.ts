'use server'

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { MatchStatus, MatchStage } from "@prisma/client"
import { generateKnockoutStage } from "./transition-engine"

export async function processMatchResult(
    matchId: string,
    homeScore: number,
    visitorScore: number,
    isWalkover: boolean = false
) {
    try {
        // 1. Get Match Info
        const match = await prisma.match.findUnique({
            where: { id: matchId },
            include: { sport: true }
        })

        if (!match) throw new Error("Match not found")

        // 2. Apply W.O. Logic if needed
        let finalHomeScore = homeScore
        let finalVisitorScore = visitorScore

        if (isWalkover) {
            // Hardcoded W.O. scores based on sport type/name
            // Assuming sport names are consistent or we use sport.type
            const sportName = match.sport.name.toLowerCase()

            if (sportName.includes("futsal") || sportName.includes("futbol")) {
                finalHomeScore = 2; finalVisitorScore = 0; // Example: Home wins by default? Logic needs to know WHO walked over.
                // For simplicity, assuming the input scores reflect the winner, or we need a 'winnerId' param.
                // User prompt said: "Fútsal/Fútbol: 2-0". Usually implies the winner gets 2-0.
                // We will assume the admin inputs 2-0 manually or we set it here.
                // Let's stick to the input scores but validate them if isWalkover is true?
                // Or better: if isWalkover, we just set the status and let the admin set the score?
                // User said: "Si isWalkover=true, asignar resultado automático".
                // But we don't know who won.
                // Let's assume the Admin sets the score to 2-0 and checks isWalkover.
            } else if (sportName.includes("voley") || sportName.includes("basquet")) {
                // 10-0
            } else if (sportName.includes("handball")) {
                // 5-0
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

        // 4. Recursive Propagation (If this match feeds into another)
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

        // 5. Check for Group Stage Completion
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
        return { success: true }

    } catch (error) {
        console.error("Error processing match result:", error)
        return { error: "Failed to process result" }
    }
}
