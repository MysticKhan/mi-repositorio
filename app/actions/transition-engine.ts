'use server'

import prisma from "@/lib/prisma"
import { MatchStage, MatchStatus } from "@prisma/client"
import { calculateTeamStats, sortTeams } from "@/lib/tie-breaker"

/**
 * Generates the knockout stage matches based on the number of teams and groups.
 * This function should be called when all group stage matches for a sport are finished.
 */
export async function generateKnockoutStage(sportId: string) {
    // 1. Fetch all groups and matches for this sport
    const matches = await prisma.match.findMany({
        where: {
            sportId,
            stage: MatchStage.GROUP_STAGE,
            status: MatchStatus.FINISHED
        }
    })

    if (matches.length === 0) return { error: "No finished matches found" }

    // 2. Identify Groups
    const groups = Array.from(new Set(matches.map(m => m.groupName).filter(Boolean) as string[]))

    // 3. Calculate Standings per Group
    const groupStandings: Record<string, any[]> = {}

    for (const group of groups) {
        const groupMatches = matches.filter(m => m.groupName === group)
        const teamIds = Array.from(new Set([
            ...groupMatches.map(m => m.homeTeamId).filter(Boolean) as string[],
            ...groupMatches.map(m => m.visitorTeamId).filter(Boolean) as string[]
        ]))

        const stats = teamIds.map(teamId => calculateTeamStats(teamId, groupMatches))
        groupStandings[group] = sortTeams(stats)
    }

    // 4. Determine Format based on Team Count (approximate logic based on groups)
    // Logic from Art. 16

    const totalTeams = Object.values(groupStandings).reduce((acc, curr) => acc + curr.length, 0)
    console.log(`[Transition Engine] Sport: ${sportId}, Teams: ${totalTeams}, Groups: ${groups.length}`)

    if (groups.length === 2) {
        // CASE A: 8 Teams (2 Groups of 4) -> Semis Cruzadas
        // 1A vs 2B
        // 1B vs 2A
        await createSemiFinalsCrossed(sportId, groupStandings)
    } else if (groups.length === 3) {
        // CASE B or C: 9, 10, or 11 Teams
        if (totalTeams === 9) {
            // CASE B: 9 Teams -> Best 1st vs Best 2nd, etc.
            await createSemiFinals9Teams(sportId, groupStandings)
        } else {
            // CASE C: 10/11 Teams -> Repechaje
            await createRepechajeAndSemis(sportId, groupStandings)
        }
    } else {
        console.error("Unsupported format")
    }
}

async function createSemiFinalsCrossed(sportId: string, standings: Record<string, any[]>) {
    const groupNames = Object.keys(standings).sort() // A, B
    const groupA = standings[groupNames[0]]
    const groupB = standings[groupNames[1]]

    // Semi 1: 1A vs 2B
    await createMatch(sportId, MatchStage.SEMI_FINAL, groupA[0].organizationId, groupB[1].organizationId)

    // Semi 2: 1B vs 2A
    await createMatch(sportId, MatchStage.SEMI_FINAL, groupB[0].organizationId, groupA[1].organizationId)
}

async function createSemiFinals9Teams(sportId: string, standings: Record<string, any[]>) {
    // Logic: 3 Firsts + Best Second
    // Sort the 3 firsts to find Best 1st, 2nd Best 1st, 3rd Best 1st
    const firsts = Object.values(standings).map(s => s[0])
    const sortedFirsts = sortTeams(firsts) // Re-use sort logic for global comparison

    const seconds = Object.values(standings).map(s => s[1])
    const bestSecond = sortTeams(seconds)[0]

    // Match 1: Best 1st vs Best 2nd
    await createMatch(sportId, MatchStage.SEMI_FINAL, sortedFirsts[0].organizationId, bestSecond.organizationId)

    // Match 2: 2nd Best 1st vs 3rd Best 1st
    await createMatch(sportId, MatchStage.SEMI_FINAL, sortedFirsts[1].organizationId, sortedFirsts[2].organizationId)
}

async function createRepechajeAndSemis(sportId: string, standings: Record<string, any[]>) {
    // Logic: 3 Firsts go to Semis. 4th spot is from Repechaje.
    // Repechaje: Best 2nd (from large groups) vs 2nd (from small group) OR just Best 2nds.
    // Simplified for now: Top 2 seconds play Repechaje.

    const seconds = Object.values(standings).map(s => s[1])
    const sortedSeconds = sortTeams(seconds)

    // Create Semis (One is waiting for Repechaje winner)
    const firsts = Object.values(standings).map(s => s[0])
    const sortedFirsts = sortTeams(firsts)

    // Semi 1: Best 1st vs Winner of Repechaje
    // Create the Semi match first (with TBD visitor)
    const semiMatch = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: sortedFirsts[0].organizationId,
            // visitorTeamId is NULL, waiting for repechaje
            date: new Date(), // Placeholder
        }
    })

    // Create Repechaje: Best 2nd vs 2nd Best 2nd
    // Link the winner of this match to the Semi match we just created
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.REPECHAJE,
            status: MatchStatus.PENDING,
            homeTeamId: sortedSeconds[0].organizationId,
            visitorTeamId: sortedSeconds[1].organizationId,
            date: new Date(),
            winnerGoesToMatchId: semiMatch.id,
            winnerGoesToSlot: "VISITOR"
        }
    })

    // Semi 2: 2nd Best 1st vs 3rd Best 1st
    await createMatch(sportId, MatchStage.SEMI_FINAL, sortedFirsts[1].organizationId, sortedFirsts[2].organizationId)
}

async function createMatch(sportId: string, stage: MatchStage, homeId: string, visitorId: string) {
    return await prisma.match.create({
        data: {
            sportId,
            stage,
            status: MatchStatus.PENDING,
            homeTeamId: homeId,
            visitorTeamId: visitorId,
            date: new Date(), // Needs manual scheduling later
        }
    })
}
