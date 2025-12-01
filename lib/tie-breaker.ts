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
export function sortTeams(teams: TeamStats[]): TeamStats[] {
    return teams.sort((a, b) => {
        // 1. Points
        if (b.points !== a.points) return b.points - a.points

        // 2. Goal Difference
        if (b.goalDiff !== a.goalDiff) return b.goalDiff - a.goalDiff

        // 3. Goals For
        if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor

        // 4. Goals Against (Less is better)
        if (a.goalsAgainst !== b.goalsAgainst) return a.goalsAgainst - b.goalsAgainst

        // 5. Fair Play (Cards) - Placeholder
        // if (a.redCards !== b.redCards) return a.redCards - b.redCards

        // 6. Random (Stable sort otherwise)
        return 0
    })
}
