"use client"

import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, Trophy, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Match {
    id: string
    date: Date
    location: string | null
    status: string
    homeScore: number | null
    visitorScore: number | null
    isWalkover: boolean | null
    sport: {
        name: string
    }
    homeTeam: {
        name: string
        shortName: string | null
        logoUrl: string | null
    } | null
    visitorTeam: {
        name: string
        shortName: string | null
        logoUrl: string | null
    } | null
}

interface AnimatedFixtureGridProps {
    matches: Match[]
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { y: 50, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 50 } }
}

export function AnimatedFixtureGrid({ matches }: AnimatedFixtureGridProps) {
    if (!matches || matches.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full"
            >
                <Card className="w-full bg-black/40 border-white/10 backdrop-blur-md border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center text-white/60">
                        <Calendar className="h-16 w-16 mb-6 opacity-20" />
                        <h3 className="text-2xl font-black text-white mb-2">SIN PARTIDOS HOY</h3>
                        <p className="text-lg">Consulta el calendario completo para ver próximos eventos.</p>
                    </CardContent>
                </Card>
            </motion.div>
        )
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
            {matches.map((match) => (
                <motion.div key={match.id} variants={item}>
                    <Card className="group relative overflow-hidden bg-black/40 border-white/10 backdrop-blur-md hover:bg-black/60 transition-all duration-500 hover:border-unc-yellow/50 hover:shadow-[0_0_30px_rgba(255,215,0,0.1)]">
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-unc-red/0 via-unc-orange/0 to-unc-yellow/0 group-hover:from-unc-red/10 group-hover:via-unc-orange/10 group-hover:to-unc-yellow/10 transition-all duration-500"></div>

                        <CardContent className="p-6 relative z-10">
                            {/* Header: Deporte y Sede */}
                            <div className="flex justify-between items-start mb-6">
                                <Badge variant="outline" className="bg-white/5 border-white/20 text-unc-yellow font-bold tracking-wider uppercase px-3 py-1">
                                    <Trophy className="h-3 w-3 mr-2" />
                                    {match.sport.name}
                                </Badge>
                                <div className="flex items-center text-xs font-medium text-white/60 bg-black/30 px-3 py-1 rounded-full">
                                    <MapPin className="h-3 w-3 mr-1 text-unc-orange" />
                                    {match.location || "Sede Central"}
                                </div>
                            </div>

                            {/* Enfrentamiento */}
                            <div className="flex items-center justify-between gap-4">
                                {/* Local */}
                                <div className="flex flex-col items-center flex-1 group/team">
                                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-gray-800 to-black border-2 border-white/10 flex items-center justify-center mb-3 shadow-lg group-hover/team:border-unc-red transition-colors duration-300">
                                        <span className="text-xl font-black text-white">
                                            {match.homeTeam?.shortName?.substring(0, 2) || "TBD"}
                                        </span>
                                    </div>
                                    <span className="text-sm font-bold text-white text-center leading-tight uppercase tracking-wide">
                                        {match.homeTeam?.name || "Por definir"}
                                    </span>
                                </div>

                                {/* VS / Score */}
                                <div className="flex flex-col items-center justify-center px-2">
                                    {match.status === 'FINISHED' && match.homeScore !== null && match.visitorScore !== null ? (
                                        <div className="flex flex-col items-center">
                                            <div className="text-3xl font-black text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                                                {match.homeScore}-{match.visitorScore}
                                            </div>
                                            <div className="flex items-center gap-1 mt-1">
                                                <span className="text-[10px] font-bold text-unc-yellow uppercase tracking-widest">Final</span>
                                                {match.isWalkover && <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">(W.O.)</span>}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 italic" suppressHydrationWarning>
                                                VS
                                            </div>
                                            <div className="mt-2 flex items-center text-unc-yellow font-bold text-lg bg-unc-yellow/10 px-3 py-0.5 rounded border border-unc-yellow/20" suppressHydrationWarning>
                                                <Clock className="h-3 w-3 mr-1.5" />
                                                {new Date(match.date).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Visitante */}
                                <div className="flex flex-col items-center flex-1 group/team">
                                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-gray-800 to-black border-2 border-white/10 flex items-center justify-center mb-3 shadow-lg group-hover/team:border-unc-yellow transition-colors duration-300">
                                        <span className="text-xl font-black text-white">
                                            {match.visitorTeam?.shortName?.substring(0, 2) || "TBD"}
                                        </span>
                                    </div>
                                    <span className="text-sm font-bold text-white text-center leading-tight uppercase tracking-wide">
                                        {match.visitorTeam?.name || "Por definir"}
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            ))}
        </motion.div>
    )
}
