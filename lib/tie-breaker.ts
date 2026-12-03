import { Organization, Match } from "@prisma/client"

export interface TeamStats {
    organizationId: string
    points: number
    goalsFor: number
    goalsAgainst: number
    goalDiff: number
    matchesPlayed: number
    wins: number
    draws: number
    losses: number
    redCards: number // For fair play tie-breaker
    yellowCards: number
}

/**
 * Calculates the stats for a team based on a list of matches.
 */
export function calculateTeamStats(teamId: string, matches: Match[]): TeamStats {
    let stats: TeamStats = {
        organizationId: teamId,
        points: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDiff: 0,
        matchesPlayed: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        redCards: 0, // Needs to be tracked in Match or separate log if not in Match model
        yellowCards: 0
    }

    for (const match of matches) {
        if (match.status !== 'FINISHED') continue

        const isHome = match.homeTeamId === teamId
        const isVisitor = match.visitorTeamId === teamId

        if (!isHome && !isVisitor) continue

        stats.matchesPlayed++

        const myScore = isHome ? (match.homeScore ?? 0) : (match.visitorScore ?? 0)
        const opponentScore = isHome ? (match.visitorScore ?? 0) : (match.homeScore ?? 0)

        stats.goalsFor += myScore
        stats.goalsAgainst += opponentScore

        if (myScore > opponentScore) {
            stats.points += 3
            stats.wins++
        } else if (myScore === opponentScore) {
            stats.points += 1
            stats.draws++
        } else {
            stats.losses++
        }
    }

    stats.goalDiff = stats.goalsFor - stats.goalsAgainst

    return stats
}

/**
 * Sorts teams based on the Official Regulations (Art. 16/163).
 * 1. Points
 * 2. Goal Difference (Global)
 * 3. Goals For (Global)
 * 4. Goals Against (Global - implied by Diff but explicit in some rules)
 * 5. Fair Play (Cards) - *Not fully implemented in Schema yet, placeholder*
 * 6. Random Draw - *Handled by random sort if all else equal*
 */
export function sortTeams<T extends TeamStats>(teams: T[]): T[] {
    return teams.sort((a, b) => {
        // Calculate averages (avoid division by zero)
        const aMatches = a.matchesPlayed || 1
        const bMatches = b.matchesPlayed || 1

        const aPointsAvg = a.points / aMatches
        const bPointsAvg = b.points / bMatches

        const aGoalDiffAvg = a.goalDiff / aMatches
        const bGoalDiffAvg = b.goalDiff / bMatches

        const aGoalsForAvg = a.goalsFor / aMatches
        const bGoalsForAvg = b.goalsFor / bMatches

        // 1. Average Points
        if (bPointsAvg !== aPointsAvg) return bPointsAvg - aPointsAvg

        // 2. Average Goal Difference
        if (bGoalDiffAvg !== aGoalDiffAvg) return bGoalDiffAvg - aGoalDiffAvg

        // 3. Average Goals For
        if (bGoalsForAvg !== aGoalsForAvg) return bGoalsForAvg - aGoalsForAvg

        // 4. Goals Against (Less is better) - Total is fine as avg is implied by diff+for, but let's stick to totals or avg
        if (a.goalsAgainst !== b.goalsAgainst) return a.goalsAgainst - b.goalsAgainst

        // 6. Random (Stable sort otherwise)
        return 0
    })
}
