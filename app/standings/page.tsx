import { StandingsTable } from "@/components/standings/standings-table"
import prisma from "@/lib/prisma"
import { calculateTeamStats, sortTeams, TeamStats } from "@/lib/tie-breaker"
import { SportType, MatchStage } from "@prisma/client"
import { Trophy, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const dynamic = 'force-dynamic'

export default async function StandingsPage() {
    // 1. Fetch all team sports
    const sports = await prisma.sport.findMany({
        where: {
            type: SportType.TEAM_MATCH
        },
        include: {
            matches: {
                where: {
                    stage: MatchStage.GROUP_STAGE
                },
                include: {
                    homeTeam: true,
                    visitorTeam: true
                }
            }
        }
    })

    // 2. Process data for each sport
    const standingsData = sports.map(sport => {
        // Group matches by groupName
        const groups: Record<string, typeof sport.matches> = {}

        sport.matches.forEach(match => {
            const groupName = match.groupName || "General"
            if (!groups[groupName]) {
                groups[groupName] = []
            }
            groups[groupName].push(match)
        })

        // Calculate stats for each group
        const groupStandings = Object.entries(groups).map(([groupName, matches]) => {
            // Identify unique teams in this group
            const teamIds = new Set<string>()
            matches.forEach(m => {
                if (m.homeTeamId) teamIds.add(m.homeTeamId)
                if (m.visitorTeamId) teamIds.add(m.visitorTeamId)
            })

            // Calculate stats for each team
            const teamsStats: (TeamStats & {
                name: string
                shortName: string | null
                logoUrl: string | null
            })[] = []

            teamIds.forEach(teamId => {
                // Find team details from one of the matches
                const matchWithTeam = matches.find(m => m.homeTeamId === teamId || m.visitorTeamId === teamId)
                const team = matchWithTeam?.homeTeamId === teamId ? matchWithTeam?.homeTeam : matchWithTeam?.visitorTeam

                if (team) {
                    const stats = calculateTeamStats(teamId, matches)
                    teamsStats.push({
                        ...stats,
                        name: team.name,
                        shortName: team.shortName,
                        logoUrl: team.logoUrl
                    })
                }
            })

            // Sort teams
            const sortedTeams = sortTeams(teamsStats)

            return {
                groupName,
                teams: sortedTeams
            }
        })

        // Sort groups alphabetically
        groupStandings.sort((a, b) => a.groupName.localeCompare(b.groupName))

        return {
            ...sport,
            standings: groupStandings
        }
    })

    return (
        <div className="min-h-screen bg-black text-white pb-20">
            {/* Header */}
            <div className="bg-gradient-to-b from-blue-900 to-black pt-12 pb-8 px-4">
                <div className="container mx-auto max-w-6xl">
                    <Link href="/">
                        <Button variant="ghost" className="text-white/60 hover:text-white mb-6 pl-0 hover:bg-transparent">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver al Inicio
                        </Button>
                    </Link>

                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-unc-yellow rounded-lg">
                            <Trophy className="h-8 w-8 text-black" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                            Tabla de Posiciones
                        </h1>
                    </div>
                    <p className="text-xl text-white/60 font-medium max-w-2xl">
                        Clasificación oficial de la fase de grupos de la Copa UNC 2026.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="container mx-auto max-w-6xl px-4 space-y-16">
                {standingsData.map((sport) => (
                    <div key={sport.id} className="space-y-6">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                            <h2 className="text-3xl font-black text-unc-yellow uppercase tracking-wide">
                                {sport.name}
                            </h2>
                            <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-white/60 uppercase tracking-widest">
                                Fase de Grupos
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {sport.standings.map((group) => (
                                <StandingsTable
                                    key={group.groupName}
                                    groupName={group.groupName}
                                    teams={group.teams}
                                />
                            ))}
                        </div>

                        {sport.standings.length === 0 && (
                            <div className="text-center py-12 bg-white/5 rounded-xl border border-dashed border-white/10">
                                <p className="text-white/40 italic">No hay grupos activos para este deporte.</p>
                            </div>
                        )}
                    </div>
                ))}

                {standingsData.length === 0 && (
                    <div className="text-center py-20">
                        <h3 className="text-2xl font-bold text-white mb-2">No hay datos disponibles</h3>
                        <p className="text-white/60">Aún no se han configurado deportes de equipo.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
