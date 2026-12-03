'use server'

import prisma from "@/lib/prisma"
import { MatchStage, MatchStatus } from "@prisma/client"
import { calculateTeamStats, sortTeams, type TeamStats } from "@/lib/tie-breaker"

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface GroupInfo {
    name: string
    size: number
    standings: TeamStats[]
}

// ============================================================================
// MAIN FUNCTION: KNOCKOUT STAGE GENERATOR
// ============================================================================

/**
 * Generates knockout stage matches based on Regulation 2025
 * 
 * Automatically detects tournament format and applies the correct logic:
 * - CASE A: 3 Groups (9 teams - 3x3) → 3 Firsts + Best Second → Direct Semis
 * - CASE B: 3 Groups (11 teams - 4-4-3) → Repechaje: Best 2nd(G4) vs 2nd(G3)
 * - CASE C: 3 Groups (10 teams - 3-3-4) → Repechaje: Best 2nd(G3) vs 2nd(G4)
 * - CASE D: 4 Groups (12+ teams) → Crossed Semis (1A vs 1C, 1B vs 1D)
 * - CASE E: 2 Groups (8 teams) → Crossed Semis (1A vs 2B, 1B vs 2A)
 * 
 * @param sportId - The sport ID to generate knockout stage for
 */
export async function generateKnockoutStage(sportId: string) {
    try {
        // 1. Fetch all finished group stage matches
        const matches = await prisma.match.findMany({
            where: {
                sportId,
                stage: MatchStage.GROUP_STAGE,
                status: MatchStatus.FINISHED
            }
        })

        if (matches.length === 0) {
            return { success: false, error: "No hay partidos de fase de grupos finalizados" }
        }

        // 2. Build group standings
        const groups = await buildGroupStandings(matches)

        if (groups.length === 0) {
            return { success: false, error: "No se pudieron construir las clasificaciones de grupo" }
        }

        // 3. Detect total teams
        const totalTeams = groups.reduce((sum, g) => sum + g.size, 0)
        const numGroups = groups.length

        console.log(`[Knockout Generator] Sport: ${sportId}, ${totalTeams} teams, ${numGroups} groups`)
        console.log(`[Knockout Generator] Group sizes: ${groups.map(g => `${g.name}(${g.size})`).join(", ")}`)

        // 4. SWITCH CASE: Apply the correct regulation logic
        if (numGroups === 3) {
            if (totalTeams === 9) {
                // CASE A: 3 Groups with 9 Teams (3x3)
                return await handle_CaseA_9Teams(sportId, groups)
            } else if (totalTeams === 11) {
                // CASE B: 3 Groups with 11 Teams (4-4-3)
                return await handle_CaseB_11Teams(sportId, groups)
            } else if (totalTeams === 10) {
                // CASE C: 3 Groups with 10 Teams (3-3-4)
                return await handle_CaseC_10Teams(sportId, groups)
            } else {
                return { success: false, error: `Formato no soportado: ${totalTeams} equipos en 3 grupos` }
            }
        } else if (numGroups === 4) {
            // CASE D: 4 Groups (Standard 12+ teams)
            return await handle_CaseD_4Groups(sportId, groups)
        } else if (numGroups === 2) {
            // CASE E: 2 Groups (8 teams)
            return await handle_CaseE_2Groups(sportId, groups)
        } else {
            return { success: false, error: `Formato no soportado: ${numGroups} grupos` }
        }

    } catch (error) {
        console.error("[Knockout Generator] Error:", error)
        return { success: false, error: "Error interno en el generador de eliminatorias" }
    }
}

// ============================================================================
// CASE A: 3 GROUPS WITH 9 TEAMS (3x3)
// ============================================================================

/**
 * Regulation 2025 - Article 151
 * 3 Groups of 3 teams → 3 Firsts + Best Second go to Semis
 * NO Repechaje needed
 */
async function handle_CaseA_9Teams(sportId: string, groups: GroupInfo[]) {
    console.log("[CASE A] 9 Teams (3x3) - Direct Semis + Full Bracket")

    // 1. Get all first-place teams
    const firsts = groups.map(g => g.standings[0])
    const sortedFirsts = sortTeams(firsts)

    // 2. Get all second-place teams and find the best
    const seconds = groups.map(g => g.standings[1])
    const bestSecond = getBestTeam(seconds)

    // 3. Create COMPLETE bracket (Final + Third Place + Connected Semis)
    await createFullBracket(
        sportId,
        sortedFirsts[0].organizationId,  // Semi 1 Home: Best 1st
        bestSecond.organizationId,        // Semi 1 Visitor: Best 2nd
        sortedFirsts[1].organizationId,  // Semi 2 Home: 2nd Best 1st
        sortedFirsts[2].organizationId   // Semi 2 Visitor: 3rd Best 1st
    )

    return {
        success: true,
        message: "Árbol completo generado (9 equipos - 3 Primeros + Mejor Segundo)",
        format: "CASE_A_9_TEAMS"
    }
}

// ============================================================================
// CASE B: 3 GROUPS WITH 11 TEAMS (4-4-3)
// ============================================================================

/**
 * Regulation 2025 - Articles 147-148
 * 2 Groups of 4 + 1 Group of 3
 * Repechaje: Best 2nd (from 4-team groups) vs 2nd (from 3-team group)
 */
async function handle_CaseB_11Teams(sportId: string, groups: GroupInfo[]) {
    console.log("[CASE B] 11 Teams (4-4-3) - Repechaje + Full Bracket")

    // 1. Separate groups by size
    const groupsOf4 = groups.filter(g => g.size === 4)
    const groupOf3 = groups.find(g => g.size === 3)

    if (groupsOf4.length !== 2 || !groupOf3) {
        return { success: false, error: "Estructura de grupos inválida para 11 equipos (esperado: 4-4-3)" }
    }

    // 2. Get first-place teams (direct semifinalists)
    const firsts = groups.map(g => g.standings[0])
    const sortedFirsts = sortTeams(firsts)

    // 3. Repechaje participants
    const secondsFrom4 = groupsOf4.map(g => g.standings[1])
    const bestSecondFrom4 = getBestTeam(secondsFrom4)
    const secondFrom3 = groupOf3.standings[1]

    // 4. Create Final and Third Place (empty)
    const { grandFinal, thirdPlaceMatch } = await createFinalAndThirdPlace(sportId)

    // 5. Create Semifinal 1 (connected, visitor from Repechaje)
    const semi1 = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: sortedFirsts[0].organizationId,
            visitorTeamId: null, // Will be filled by Repechaje winner
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 1",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "HOME",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    // 6. Create Repechaje (feeds into Semi 1)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.REPECHAJE,
            status: MatchStatus.PENDING,
            homeTeamId: bestSecondFrom4.organizationId,
            visitorTeamId: secondFrom3.organizationId,
            date: new Date(),
            location: "Por definir",
            groupName: "Repechaje",
            winnerGoesToMatchId: semi1.id,
            winnerGoesToSlot: "VISITOR"
        }
    })

    // 7. Create Semifinal 2 (connected, both teams assigned)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: sortedFirsts[1].organizationId,
            visitorTeamId: sortedFirsts[2].organizationId,
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 2",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "VISITOR",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    return {
        success: true,
        message: "Árbol completo generado (11 equipos - Repechaje + Semis + Final)",
        format: "CASE_B_11_TEAMS"
    }
}

// ============================================================================
// CASE C: 3 GROUPS WITH 10 TEAMS (3-3-4)
// ============================================================================

/**
 * Regulation 2025 - Articles 149-150
 * 2 Groups of 3 + 1 Group of 4
 * Repechaje: Best 2nd (from 3-team groups) vs 2nd (from 4-team group)
 */
async function handle_CaseC_10Teams(sportId: string, groups: GroupInfo[]) {
    console.log("[CASE C] 10 Teams (3-3-4) - Repechaje + Full Bracket")

    // 1. Separate groups by size
    const groupsOf3 = groups.filter(g => g.size === 3)
    const groupOf4 = groups.find(g => g.size === 4)

    if (groupsOf3.length !== 2 || !groupOf4) {
        return { success: false, error: "Estructura de grupos inválida para 10 equipos (esperado: 3-3-4)" }
    }

    // 2. Get first-place teams
    const firsts = groups.map(g => g.standings[0])
    const sortedFirsts = sortTeams(firsts)

    // 3. Repechaje participants
    const secondsFrom3 = groupsOf3.map(g => g.standings[1])
    const bestSecondFrom3 = getBestTeam(secondsFrom3)
    const secondFrom4 = groupOf4.standings[1]

    // 4. Create Final and Third Place (empty)
    const { grandFinal, thirdPlaceMatch } = await createFinalAndThirdPlace(sportId)

    // 5. Create Semifinal 1 (connected, visitor from Repechaje)
    const semi1 = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: sortedFirsts[0].organizationId,
            visitorTeamId: null, // Will be filled by Repechaje winner
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 1",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "HOME",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    // 6. Create Repechaje (feeds into Semi 1)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.REPECHAJE,
            status: MatchStatus.PENDING,
            homeTeamId: bestSecondFrom3.organizationId,
            visitorTeamId: secondFrom4.organizationId,
            date: new Date(),
            location: "Por definir",
            groupName: "Repechaje",
            winnerGoesToMatchId: semi1.id,
            winnerGoesToSlot: "VISITOR"
        }
    })

    // 7. Create Semifinal 2 (connected, both teams assigned)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: sortedFirsts[1].organizationId,
            visitorTeamId: sortedFirsts[2].organizationId,
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 2",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "VISITOR",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    return {
        success: true,
        message: "Árbol completo generado (10 equipos - Repechaje + Semis + Final)",
        format: "CASE_C_10_TEAMS"
    }
}

// ============================================================================
// CASE D: 4 GROUPS (12+ TEAMS)
// ============================================================================

/**
 * Standard format: Only first-place teams advance
 * Crossed semifinals: 1A vs 1C, 1B vs 1D
 */
async function handle_CaseD_4Groups(sportId: string, groups: GroupInfo[]) {
    console.log("[CASE D] 4 Groups - Crossed Semis + Full Bracket")

    if (groups.length !== 4) {
        return { success: false, error: "Se esperaban exactamente 4 grupos" }
    }

    // Sort groups alphabetically for consistency
    const sortedGroups = groups.sort((a, b) => a.name.localeCompare(b.name))

    // Create COMPLETE bracket (Final + Third Place + Connected Semis)
    await createFullBracket(
        sportId,
        sortedGroups[0].standings[0].organizationId, // Semi 1 Home: 1st Group A
        sortedGroups[2].standings[0].organizationId, // Semi 1 Visitor: 1st Group C
        sortedGroups[1].standings[0].organizationId, // Semi 2 Home: 1st Group B
        sortedGroups[3].standings[0].organizationId  // Semi 2 Visitor: 1st Group D
    )

    return {
        success: true,
        message: "Árbol completo generado (4 grupos - Semifinales cruzadas)",
        format: "CASE_D_4_GROUPS"
    }
}

// ============================================================================
// CASE E: 2 GROUPS (8 TEAMS)
// ============================================================================

/**
 * Regulation 2025 - Articles 152-153
 * 2 Groups of 4 → Crossed semifinals
 * 1A vs 2B, 1B vs 2A
 */
async function handle_CaseE_2Groups(sportId: string, groups: GroupInfo[]) {
    console.log("[CASE E] 2 Groups (8 teams) - Crossed Semis + Full Bracket")

    if (groups.length !== 2) {
        return { success: false, error: "Se esperaban exactamente 2 grupos" }
    }

    const sortedGroups = groups.sort((a, b) => a.name.localeCompare(b.name))
    const groupA = sortedGroups[0]
    const groupB = sortedGroups[1]

    // Create COMPLETE bracket (Final + Third Place + Connected Semis)
    await createFullBracket(
        sportId,
        groupA.standings[0].organizationId, // Semi 1 Home: 1st A
        groupB.standings[1].organizationId, // Semi 1 Visitor: 2nd B
        groupB.standings[0].organizationId, // Semi 2 Home: 1st B
        groupA.standings[1].organizationId  // Semi 2 Visitor: 2nd A
    )

    return {
        success: true,
        message: "Árbol completo generado (2 grupos - Semifinales cruzadas)",
        format: "CASE_E_2_GROUPS"
    }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Builds group standings from finished matches
 */
async function buildGroupStandings(matches: any[]): Promise<GroupInfo[]> {
    const groupNames = Array.from(new Set(matches.map(m => m.groupName).filter(Boolean) as string[]))
    const groups: GroupInfo[] = []

    for (const groupName of groupNames) {
        const groupMatches = matches.filter(m => m.groupName === groupName)
        const teamIds = Array.from(new Set([
            ...groupMatches.map(m => m.homeTeamId).filter(Boolean) as string[],
            ...groupMatches.map(m => m.visitorTeamId).filter(Boolean) as string[]
        ]))

        const stats = teamIds.map(teamId => calculateTeamStats(teamId, groupMatches))
        const sortedStandings = sortTeams(stats)

        groups.push({
            name: groupName,
            size: teamIds.length,
            standings: sortedStandings
        })
    }

    return groups
}

/**
 * Returns the best team from an array of teams (highest points, goal diff, etc.)
 */
function getBestTeam(teams: TeamStats[]): TeamStats {
    return sortTeams(teams)[0]
}

/**
 * Creates Final and Third Place placeholder matches (empty teams)
 * Returns both match objects for connection to Semifinals
 */
async function createFinalAndThirdPlace(sportId: string) {
    // Step 1: Create FINAL (empty)
    const grandFinal = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: null,
            visitorTeamId: null,
            date: new Date(),
            location: "Por definir",
            groupName: "FINAL"
        }
    })

    // Step 2: Create THIRD_PLACE (empty)
    const thirdPlaceMatch = await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.THIRD_PLACE,
            status: MatchStatus.PENDING,
            homeTeamId: null,
            visitorTeamId: null,
            date: new Date(),
            location: "Por definir",
            groupName: "3er Puesto"
        }
    })

    return { grandFinal, thirdPlaceMatch }
}

/**
 * Creates the complete bracket structure:
 * - Final (empty)
 * - Third Place (empty)
 * - Semifinal 1 (connected to Final as HOME winner, Third Place for loser)
 * - Semifinal 2 (connected to Final as VISITOR winner, Third Place for loser)
 */
async function createFullBracket(
    sportId: string,
    semi1HomeId: string,
    semi1VisitorId: string,
    semi2HomeId: string,
    semi2VisitorId: string
) {
    // Step 1 & 2: Create Final and Third Place
    const { grandFinal, thirdPlaceMatch } = await createFinalAndThirdPlace(sportId)

    // Step 3: Create Semifinal 1 (connected)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: semi1HomeId,
            visitorTeamId: semi1VisitorId,
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 1",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "HOME",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    // Step 4: Create Semifinal 2 (connected)
    await prisma.match.create({
        data: {
            sportId,
            stage: MatchStage.SEMI_FINAL,
            status: MatchStatus.PENDING,
            homeTeamId: semi2HomeId,
            visitorTeamId: semi2VisitorId,
            date: new Date(),
            location: "Por definir",
            groupName: "Semifinal 2",
            winnerGoesToMatchId: grandFinal.id,
            winnerGoesToSlot: "VISITOR",
            loserGoesToMatchId: thirdPlaceMatch.id
        }
    })

    return { grandFinal, thirdPlaceMatch }
}

/**
 * Creates a standard match
 */
async function createMatch(
    sportId: string,
    stage: MatchStage,
    homeId: string,
    visitorId: string,
    groupName?: string
) {
    return await prisma.match.create({
        data: {
            sportId,
            stage,
            status: MatchStatus.PENDING,
            homeTeamId: homeId,
            visitorTeamId: visitorId,
            date: new Date(), // Placeholder - Admin schedules later
            location: "Por definir",
            groupName: groupName || stage
        }
    })
}
