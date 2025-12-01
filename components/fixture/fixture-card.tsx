"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Trophy, Clock } from "lucide-react"
import { format } from "date-fns"
import { Match, Sport, Organization } from "@prisma/client"

interface FixtureCardProps {
    match: Match & {
        sport: Sport
        homeTeam: Organization | null
        visitorTeam: Organization | null
    }
}

export function FixtureCard({ match }: FixtureCardProps) {
    const matchDate = new Date(match.date)
    const isFinished = match.status === "FINISHED"

    return (
        <Card className="group relative overflow-hidden bg-black/40 border-white/10 backdrop-blur-md hover:bg-black/60 transition-all duration-500 hover:border-unc-orange/50 hover:shadow-[0_0_20px_rgba(255,107,53,0.15)]">
            {/* Glow effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-unc-red/0 via-unc-orange/0 to-unc-yellow/0 group-hover:from-unc-red/5 group-hover:via-unc-orange/5 group-hover:to-unc-yellow/5 transition-all duration-500"></div>

            <CardContent className="p-5 relative z-10">
                {/* Header: Deporte y Sede */}
                <div className="flex justify-between items-start mb-4">
                    <Badge variant="outline" className="bg-white/5 border-white/20 text-unc-yellow font-bold tracking-wider uppercase px-2 py-0.5 text-[10px]">
                        <Trophy className="h-3 w-3 mr-1.5" />
                        {match.sport.name}
                    </Badge>
                    <div className="flex items-center text-[10px] font-medium text-white/60 bg-black/30 px-2 py-0.5 rounded-full">
                        <MapPin className="h-3 w-3 mr-1 text-unc-orange" />
                        {match.location || "Sede Central"}
                    </div>
                </div>

                {/* Enfrentamiento */}
                <div className="flex items-center justify-between gap-2">
                    {/* Local */}
                    <div className="flex flex-col items-center flex-1 group/team">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center mb-2 shadow-lg group-hover/team:border-unc-red transition-colors duration-300">
                            <span className="text-lg font-black text-white">
                                {match.homeTeam?.shortName?.substring(0, 2) || "L"}
                            </span>
                        </div>
                        <span className="text-xs font-bold text-white text-center leading-tight uppercase tracking-wide line-clamp-2 h-8 flex items-center justify-center">
                            {match.homeTeam?.name || "Local"}
                        </span>
                    </div>

                    {/* VS / Score */}
                    <div className="flex flex-col items-center justify-center px-1 min-w-[80px]">
                        {isFinished ? (
                            <div className="flex flex-col items-center">
                                <div className="text-2xl font-black text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                                    {match.homeScore ?? 0}-{match.visitorScore ?? 0}
                                </div>
                                <span className="text-[9px] font-bold text-unc-yellow uppercase tracking-widest mt-0.5">Final</span>
                                {match.isWalkover && (
                                    <span className="text-[8px] font-bold text-red-500 uppercase tracking-widest mt-0.5">W.O.</span>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 italic transform -skew-x-12">
                                    VS
                                </div>
                                <div className="mt-1 flex items-center text-unc-orange font-bold text-sm bg-unc-orange/10 px-2 py-0.5 rounded border border-unc-orange/20">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {format(matchDate, "HH:mm")}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Visitante */}
                    <div className="flex flex-col items-center flex-1 group/team">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center mb-2 shadow-lg group-hover/team:border-unc-yellow transition-colors duration-300">
                            <span className="text-lg font-black text-white">
                                {match.visitorTeam?.shortName?.substring(0, 2) || "V"}
                            </span>
                        </div>
                        <span className="text-xs font-bold text-white text-center leading-tight uppercase tracking-wide line-clamp-2 h-8 flex items-center justify-center">
                            {match.visitorTeam?.name || "Visitante"}
                        </span>
                    </div>
                </div>

                {/* Group/Stage Info */}
                <div className="mt-4 text-center">
                    <span className="text-[10px] text-white/40 uppercase tracking-widest">
                        {match.groupName ? `Grupo ${match.groupName}` : match.stage.replace("_", " ")}
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}
