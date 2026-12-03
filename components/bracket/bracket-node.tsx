import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface BracketNodeProps {
    match: {
        id: string
        homeTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
        visitorTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
        homeScore?: number | null
        visitorScore?: number | null
        status: string
        stage: string
    }
    round: string
    className?: string
    onEdit?: (matchId: string) => void
    onDelete?: (matchId: string) => void
}

export function BracketNode({ match, round, className, onEdit, onDelete }: BracketNodeProps) {
    const isFinished = match.status === "FINISHED"
    const hasTeams = match.homeTeam && match.visitorTeam

    const getTeamDisplay = (team: typeof match.homeTeam) => {
        if (!team) return "TBD"
        return team.shortName || team.name
    }

    const getWinnerClass = (isHome: boolean) => {
        if (!isFinished) return ""

        const homeScore = match.homeScore ?? null
        const visitorScore = match.visitorScore ?? null

        if (homeScore === null || visitorScore === null) return ""

        const isWinner = isHome
            ? homeScore > visitorScore
            : visitorScore > homeScore

        return isWinner
            ? "font-bold text-unc-yellow bg-unc-yellow/10 border-l-4 border-unc-yellow"
            : "text-gray-400 opacity-60"
    }

    const isFinal = match.stage === "FINAL"

    return (
        <div className={cn(
            "relative w-full md:w-72 bg-gradient-to-br from-black/80 to-black/60 backdrop-blur-md border-2 rounded-xl p-4 transition-all duration-300 shadow-xl group",
            isFinal
                ? "border-unc-yellow/70 hover:border-unc-yellow hover:shadow-unc-yellow/30"
                : "border-unc-yellow/30 hover:border-unc-yellow/60 hover:shadow-unc-orange/20",
            className
        )}>
            {/* Round Badge */}
            <div className="mb-3 flex items-center justify-between">
                <Badge
                    variant="outline"
                    className={cn(
                        "text-xs uppercase tracking-wider font-bold",
                        isFinal
                            ? "bg-unc-fire text-white border-unc-yellow"
                            : "bg-unc-fire/20 text-unc-yellow border-unc-yellow/50"
                    )}
                >
                    {round}
                </Badge>

                <div className="flex items-center gap-2">
                    {isFinished && (
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white text-[10px] px-1.5 h-5">
                            Finalizado
                        </Badge>
                    )}
                    {onEdit && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-gray-400 hover:text-white hover:bg-white/10"
                            onClick={(e) => {
                                e.stopPropagation()
                                onEdit(match.id)
                            }}
                        >
                            <Edit className="h-3 w-3" />
                        </Button>
                    )}
                    {onDelete && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            onClick={(e) => {
                                e.stopPropagation()
                                onDelete(match.id)
                            }}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Teams */}
            <div className="space-y-1">
                {/* Home Team */}
                <div className={cn(
                    "flex items-center justify-between p-3 rounded-lg transition-all duration-200",
                    "bg-white/5 hover:bg-white/10",
                    getWinnerClass(true)
                )}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        {match.homeTeam?.logoUrl ? (
                            <img
                                src={match.homeTeam.logoUrl}
                                alt={match.homeTeam.name}
                                className="w-8 h-8 object-contain flex-shrink-0 drop-shadow-lg"
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xs flex-shrink-0 font-bold text-gray-400">
                                ?
                            </div>
                        )}
                        <span className="text-sm font-medium truncate">{getTeamDisplay(match.homeTeam)}</span>
                    </div>
                    {hasTeams && (
                        <span className="text-2xl font-black ml-3 min-w-[2rem] text-right">
                            {match.homeScore ?? "-"}
                        </span>
                    )}
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-unc-orange to-transparent opacity-30" />

                {/* Visitor Team */}
                <div className={cn(
                    "flex items-center justify-between p-3 rounded-lg transition-all duration-200",
                    "bg-white/5 hover:bg-white/10",
                    getWinnerClass(false)
                )}>
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        {match.visitorTeam?.logoUrl ? (
                            <img
                                src={match.visitorTeam.logoUrl}
                                alt={match.visitorTeam.name}
                                className="w-8 h-8 object-contain flex-shrink-0 drop-shadow-lg"
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xs flex-shrink-0 font-bold text-gray-400">
                                ?
                            </div>
                        )}
                        <span className="text-sm font-medium truncate">{getTeamDisplay(match.visitorTeam)}</span>
                    </div>
                    {hasTeams && (
                        <span className="text-2xl font-black ml-3 min-w-[2rem] text-right">
                            {match.visitorScore ?? "-"}
                        </span>
                    )}
                </div>
            </div>

            {/* Status */}
            {!hasTeams && (
                <p className="text-center text-xs text-gray-500 mt-3 italic font-medium">
                    Pendiente de clasificación
                </p>
            )}

            {/* Connection Points for SVG Lines (invisible anchors) */}
            <div className="absolute right-0 top-1/2 w-1 h-1" data-connection-point="right" />
            <div className="absolute left-0 top-1/2 w-1 h-1" data-connection-point="left" />
        </div>
    )
}
