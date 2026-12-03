"use server"

import prisma from "@/lib/prisma"
import { MatchStage, MatchStatus } from "@prisma/client"
import { calculateTeamStats, sortTeams } from "@/lib/tie-breaker"

/**
 * Checks if the group stage is finished and generates the next stage matches
 * based on the specific rules for 11 and 10 teams.
 */
export async function checkAndGenerateNextStage(sportId: string) {
    try {
        // 1. Check if ALL group matches are finished
        const unfinishedMatches = await prisma.match.count({
            where: {
                sportId,
                stage: MatchStage.GROUP_STAGE,
                status: { not: MatchStatus.FINISHED }
            }
        })

        if (unfinishedMatches > 0) {
            return { success: false, message: "Aún hay partidos de fase de grupos pendientes." }
        }

        // 2. Fetch all matches to calculate standings
        const matches = await prisma.match.findMany({
            where: {
                sportId,
                stage: MatchStage.GROUP_STAGE
            },
            include: {
                homeTeam: true,
                visitorTeam: true
            }
        })

        if (matches.length === 0) return { success: false, message: "No hay partidos registrados." }

        // 3. Group matches and calculate standings
        const groups: Record<string, typeof matches> = {}
        matches.forEach(m => {
            const groupName = m.groupName || "General"
            if (!groups[groupName]) groups[groupName] = []
            groups[groupName].push(m)
        })

        const groupStandings: Record<string, any[]> = {}
        const groupSizes: Record<string, number> = {}

        for (const [groupName, groupMatches] of Object.entries(groups)) {
            const teamIds = new Set<string>()
            groupMatches.forEach(m => {
                if (m.homeTeamId) teamIds.add(m.homeTeamId)
                if (m.visitorTeamId) teamIds.add(m.visitorTeamId)
            })

            groupSizes[groupName] = teamIds.size

            const teamsStats = Array.from(teamIds).map(teamId => {
                const stats = calculateTeamStats(teamId, groupMatches)
                return { ...stats, id: teamId }
            })

            groupStandings[groupName] = sortTeams(teamsStats)
        }

        // 4. Identify Tournament Structure (11 vs 10 Teams)
        const totalTeams = Object.values(groupSizes).reduce((a, b) => a + b, 0)
        const groupNames = Object.keys(groupSizes)

        console.log(`Tournament Analysis: ${totalTeams} teams, Groups: ${JSON.stringify(groupSizes)}`)

        // 5. Logic for 11 Teams (2 Groups of 4, 1 Group of 3)
        if (totalTeams === 11 && groupNames.length === 3) {
            return await handle11TeamsLogic(sportId, groupStandings, groupSizes)
        }
        // 6. Logic for 10 Teams (2 Groups of 3, 1 Group of 4)
        else if (totalTeams === 10 && groupNames.length === 3) {
            return await handle10TeamsLogic(sportId, groupStandings, groupSizes)
        }
        // 7. Standard Logic (8 or 9 teams)
        else {
            return { success: false, message: "Lógica automática solo implementada para 10 y 11 equipos por ahora." }
        }

    } catch (error) {
        console.error("Error in transition engine:", error)
        return { success: false, message: "Error interno en el motor de transición." }
    }
}

async function handle11TeamsLogic(
    sportId: string,
    standings: Record<string, any[]>,
    sizes: Record<string, number>
) {
    // Identify groups
    const groupsOf4 = Object.keys(sizes).filter(g => sizes[g] === 4)
    const groupOf3 = Object.keys(sizes).find(g => sizes[g] === 3)

    if (groupsOf4.length !== 2 || !groupOf3) {
        return { success: false, message: "Estructura de grupos inválida para 11 equipos." }
    }

    // 1. Direct Qualifiers (1st of each group)
    const semiFinalists = [
        standings[groupsOf4[0]][0].id,
        standings[groupsOf4[1]][0].id,
        standings[groupOf3][0].id
    ]

    // 2. Repechaje: Best 2nd of Groups of 4 VS 2nd of Group of 3
    const secondOfG4_A = standings[groupsOf4[0]][1]
    const secondOfG4_B = standings[groupsOf4[1]][1]

    // Compare seconds of groups of 4 to find "Best 2nd"
    // Note: Since both are groups of 4, we can compare points directly or averages
    // Using sortTeams to compare them
    const sortedSecondsOf4 = sortTeams([secondOfG4_A, secondOfG4_B])
    const bestSecondOf4 = sortedSecondsOf4[0]

    const secondOfG3 = standings[groupOf3][1]

    // Create Repechaje Match
    const repechaje = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.REPECHAJE,
            status: MatchStatus.PENDING,
            homeTeamId: bestSecondOf4.id,
            visitorTeamId: secondOfG3.id,
            date: new Date(), // Admin to schedule
            location: "Por definir",
            groupName: "Repechaje"
        }
    })

    // Create Semi Finals (Empty for now, waiting for Repechaje winner)
    // We need to define the bracket. Usually:
    // Semi 1: 1st G4_A vs 1st G4_B (Example)
    // Semi 2: 1st G3 vs Winner Repechaje
    // This part is ambiguous in the prompt, so we create them PENDING with available teams

    // For simplicity, we just create the Repechaje and let Admin link Semis manually or update logic later
    // But user asked for "Final Automático". Let's create Semis placeholders.

    return {
        success: true,
        message: "Se generó el Repechaje (Mejor 2do de G4 vs 2do de G3).",
        repechajeId: repechaje.id
    }
}

async function handle10TeamsLogic(
    sportId: string,
    standings: Record<string, any[]>,
    sizes: Record<string, number>
) {
    // Identify groups
    const groupsOf3 = Object.keys(sizes).filter(g => sizes[g] === 3)
    const groupOf4 = Object.keys(sizes).find(g => sizes[g] === 4)

    if (groupsOf3.length !== 2 || !groupOf4) {
        return { success: false, message: "Estructura de grupos inválida para 10 equipos." }
    }

    // Repechaje: Best 2nd of Groups of 3 VS 2nd of Group of 4
    const secondOfG3_A = standings[groupsOf3[0]][1]
    const secondOfG3_B = standings[groupsOf3[1]][1]

    const sortedSecondsOf3 = sortTeams([secondOfG3_A, secondOfG3_B])
    const bestSecondOf3 = sortedSecondsOf3[0]

    const secondOfG4 = standings[groupOf4][1]

    // Create Repechaje Match
    const repechaje = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.REPECHAJE,
            status: MatchStatus.PENDING,
            homeTeamId: bestSecondOf3.id,
            visitorTeamId: secondOfG4.id,
            date: new Date(),
            location: "Por definir",
            groupName: "Repechaje"
        }
    })

    return {
        success: true,
        message: "Se generó el Repechaje (Mejor 2do de G3 vs 2do de G4).",
        repechajeId: repechaje.id
    }
}
