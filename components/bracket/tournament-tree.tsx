import { BracketMatch } from "./bracket-match"
import { BracketLines } from "./bracket-lines"
import { Trophy, Sparkles } from "lucide-react"

interface Team {
    name: string
    shortName: string | null
    logoUrl: string | null
}

interface Match {
    id: string
    homeTeam?: Team | null
    visitorTeam?: Team | null
    homeScore?: number | null
    visitorScore?: number | null
    status: string
    stage: string
    sport?: { name: string; icon?: string | null }
}

interface TournamentTreeProps {
    matches: Match[]
    isAdmin?: boolean
    onEditMatch?: (matchId: string) => void
    onDeleteMatch?: (matchId: string) => void
}

export function TournamentTree({ matches, isAdmin = false, onEditMatch, onDeleteMatch }: TournamentTreeProps) {
    // Organize matches by stage
    const repechaje = matches.filter(m => m.stage === "REPECHAJE")
    const semifinals = matches.filter(m => m.stage === "SEMI_FINAL")
    const thirdPlace = matches.find(m => m.stage === "THIRD_PLACE")
    const final = matches.find(m => m.stage === "FINAL")

    // Determine champion
    const champion = getChampion(final)
    const sportName = final?.sport?.name || "Torneo"
    const sportIcon = final?.sport?.icon || "🏆"

    const getRoundLabel = (stage: string) => {
        switch (stage) {
            case "REPECHAJE": return "Repechaje"
            case "SEMI_FINAL": return "Semifinal"
            case "THIRD_PLACE": return "3er Puesto"
            case "FINAL": return "Final"
            default: return stage
        }
    }

    // Define connections for SVG lines
    const connections: { from: string, to: string }[] = []

    // Connect Repechaje to Semis (if exists)
    if (repechaje.length > 0 && semifinals.length > 1) {
        connections.push({ from: `match-${repechaje[0].id}`, to: `match-${semifinals[0].id}` })
    }

    // Connect Semis to Final
    if (final) {
        semifinals.forEach(semi => {
            connections.push({ from: `match-${semi.id}`, to: `match-${final.id}` })
        })
    }

    return (
        <div className="w-full pb-8">
            {/* Champion Banner */}
            {champion && (
                <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-unc-yellow via-unc-orange to-unc-fire p-8 shadow-2xl border-2 border-unc-yellow/50">
                        <div className="absolute inset-0 bg-[url('/sparkle-pattern.svg')] opacity-10 animate-pulse" />

                        <div className="relative z-10 text-center space-y-3">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <Trophy className="h-12 w-12 text-black animate-bounce" />
                                <Sparkles className="h-8 w-8 text-black animate-pulse" />
                                <Trophy className="h-12 w-12 text-black animate-bounce" style={{ animationDelay: "0.2s" }} />
                            </div>

                            <h1 className="text-4xl md:text-5xl font-black text-black uppercase tracking-wider drop-shadow-sm">
                                ¡Felicidades {champion.shortName || champion.name}!
                            </h1>

                            <div className="flex items-center justify-center gap-2">
                                <span className="text-2xl">{sportIcon}</span>
                                <p className="text-2xl md:text-3xl font-bold text-black">
                                    CAMPEÓN COPA UNC 2025 - {sportName.toUpperCase()}
                                </p>
                                <span className="text-2xl">{sportIcon}</span>
                            </div>

                            {champion.logoUrl && (
                                <div className="flex justify-center mt-4">
                                    <img
                                        src={champion.logoUrl}
                                        alt={champion.name}
                                        className="h-28 w-28 object-contain drop-shadow-2xl animate-pulse"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile View - Vertical Stack */}
            <div className="md:hidden space-y-8 px-4">
                {repechaje.length > 0 && (
                    <div>
                        <h3 className="text-xl font-bold text-unc-yellow mb-4 uppercase tracking-wider text-center">Repechaje</h3>
                        <div className="space-y-4">
                            {repechaje.map(match => (
                                <BracketMatch
                                    key={match.id}
                                    id={`mobile-match-${match.id}`}
                                    match={match}
                                    round={getRoundLabel(match.stage)}
                                    onEdit={isAdmin ? onEditMatch : undefined}
                                    onDelete={isAdmin ? onDeleteMatch : undefined}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {semifinals.length > 0 && (
                    <div>
                        <h3 className="text-xl font-bold text-unc-yellow mb-4 uppercase tracking-wider text-center">Semifinales</h3>
                        <div className="space-y-4">
                            {semifinals.map(match => (
                                <BracketMatch
                                    key={match.id}
                                    id={`mobile-match-${match.id}`}
                                    match={match}
                                    round={getRoundLabel(match.stage)}
                                    onEdit={isAdmin ? onEditMatch : undefined}
                                    onDelete={isAdmin ? onDeleteMatch : undefined}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {(thirdPlace || final) && (
                    <div>
                        <h3 className="text-xl font-bold text-unc-yellow mb-4 uppercase tracking-wider text-center">Finales</h3>
                        <div className="space-y-4">
                            {thirdPlace && (
                                <BracketMatch
                                    id={`mobile-match-${thirdPlace.id}`}
                                    match={thirdPlace}
                                    round={getRoundLabel(thirdPlace.stage)}
                                    onEdit={isAdmin ? onEditMatch : undefined}
                                    onDelete={isAdmin ? onDeleteMatch : undefined}
                                />
                            )}
                            {final && (
                                <BracketMatch
                                    id={`mobile-match-${final.id}`}
                                    match={final}
                                    round={getRoundLabel(final.stage)}
                                    className="ring-4 ring-unc-yellow/50"
                                    onEdit={isAdmin ? onEditMatch : undefined}
                                    onDelete={isAdmin ? onDeleteMatch : undefined}
                                />
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop View - Horizontal Bracket with Smart SVG Connectors */}
            <div className="hidden md:block overflow-x-auto">
                <div className="bracket-container relative min-w-max min-h-[700px] px-8">
                    {/* SVG Layer */}
                    <BracketLines connections={connections} />

                    <div className="relative flex items-center justify-center gap-32 py-16 h-full">
                        {/* Repechaje Column */}
                        {repechaje.length > 0 && (
                            <div className="flex flex-col justify-center relative z-10">
                                <h3 className="absolute -top-16 left-1/2 -translate-x-1/2 text-lg font-bold text-unc-yellow uppercase tracking-wider whitespace-nowrap">
                                    Repechaje
                                </h3>
                                <div className="flex flex-col gap-8 relative">
                                    {repechaje.map((match, idx) => (
                                        <BracketMatch
                                            key={match.id}
                                            id={`match-${match.id}`}
                                            match={match}
                                            round={`Repechaje ${idx + 1}`}
                                            onEdit={isAdmin ? onEditMatch : undefined}
                                            onDelete={isAdmin ? onDeleteMatch : undefined}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Semifinals Column */}
                        {semifinals.length > 0 && (
                            <div className="relative z-10 flex flex-col justify-center min-h-[600px]">
                                <h3 className="absolute -top-16 left-1/2 -translate-x-1/2 text-lg font-bold text-unc-yellow uppercase tracking-wider whitespace-nowrap">
                                    Semifinales
                                </h3>

                                <div className="flex flex-col gap-48 relative">
                                    {semifinals.map((match, idx) => (
                                        <BracketMatch
                                            key={match.id}
                                            id={`match-${match.id}`}
                                            match={match}
                                            round={`Semi ${idx + 1}`}
                                            onEdit={isAdmin ? onEditMatch : undefined}
                                            onDelete={isAdmin ? onDeleteMatch : undefined}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Finals Column */}
                        {(thirdPlace || final) && (
                            <div className="flex flex-col gap-24 items-center justify-center relative z-10 min-h-[600px]">
                                <h3 className="absolute -top-16 text-lg font-bold text-unc-yellow uppercase tracking-wider whitespace-nowrap">
                                    Finales
                                </h3>

                                {/* Grand Final */}
                                {final && (
                                    <div className="flex flex-col items-center relative">
                                        <BracketMatch
                                            id={`match-${final.id}`}
                                            match={final}
                                            round="GRAN FINAL"
                                            className="ring-4 ring-unc-yellow/70 shadow-2xl shadow-unc-yellow/40 scale-110 bg-black"
                                            onEdit={isAdmin ? onEditMatch : undefined}
                                            onDelete={isAdmin ? onDeleteMatch : undefined}
                                        />

                                        {/* Trophy Below Final */}
                                        <div className="relative mt-12">
                                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-1 h-8 bg-unc-orange" />
                                            <div className="p-8 bg-gradient-to-br from-unc-yellow via-unc-orange to-unc-fire rounded-full shadow-2xl shadow-unc-yellow/60 animate-pulse">
                                                <Trophy className="h-16 w-16 text-black" />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Third Place Match - Below Final */}
                                {thirdPlace && (
                                    <div className="mt-8 opacity-90 scale-90">
                                        <div className="text-center text-unc-yellow/60 text-xs uppercase font-bold mb-2 tracking-widest">3er Puesto</div>
                                        <BracketMatch
                                            id={`match-${thirdPlace.id}`}
                                            match={thirdPlace}
                                            round="Bronce"
                                            onEdit={isAdmin ? onEditMatch : undefined}
                                            onDelete={isAdmin ? onDeleteMatch : undefined}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Empty State */}
            {matches.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-gray-800 rounded-xl bg-black/20">
                    <Trophy className="h-24 w-24 mx-auto text-gray-700 mb-4" />
                    <h3 className="text-2xl font-bold text-gray-500 mb-2">No hay partidos de fases finales</h3>
                    <p className="text-gray-600">Las llaves aparecerán aquí cuando se generen los partidos eliminatorios.</p>
                </div>
            )}
        </div>
    )
}

// Helper: Get champion from final match
function getChampion(finalMatch?: Match): Team | null {
    if (!finalMatch || finalMatch.status !== "FINISHED") return null
    if (!finalMatch.homeTeam || !finalMatch.visitorTeam) return null
    if (finalMatch.homeScore == null || finalMatch.visitorScore == null) return null

    if (finalMatch.homeScore > finalMatch.visitorScore) {
        return finalMatch.homeTeam
    } else if (finalMatch.visitorScore > finalMatch.homeScore) {
        return finalMatch.visitorTeam
    }

    return null
}
