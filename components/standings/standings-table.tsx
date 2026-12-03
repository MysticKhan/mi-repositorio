"use client"

import { TeamStats } from "@/lib/tie-breaker"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

interface StandingsTableProps {
    groupName: string
    teams: (TeamStats & { 
        name: string
        shortName: string | null
        logoUrl: string | null 
    })[]
}

export function StandingsTable({ groupName, teams }: StandingsTableProps) {
    return (
        <div className="w-full overflow-hidden rounded-xl border border-blue-900/30 bg-black/40 backdrop-blur-sm shadow-xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-4 border-b border-blue-700/50">
                <h3 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="text-unc-yellow">★</span> {groupName}
                </h3>
            </div>

            {/* Table */}
            <Table>
                <TableHeader className="bg-blue-950/50">
                    <TableRow className="border-blue-800/30 hover:bg-transparent">
                        <TableHead className="w-16 text-center text-blue-200 font-bold">POS</TableHead>
                        <TableHead className="text-blue-200 font-bold">EQUIPO</TableHead>
                        <TableHead className="w-16 text-center text-unc-yellow font-black text-lg">PTS</TableHead>
                        <TableHead className="w-16 text-center text-blue-200 font-bold">DG</TableHead>
                        <TableHead className="w-16 text-center text-blue-200 font-bold">PJ</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {teams.map((team, index) => (
                        <TableRow 
                            key={team.organizationId} 
                            className={cn(
                                "border-blue-900/20 transition-colors hover:bg-blue-900/20",
                                index < 2 ? "bg-blue-900/10" : "" // Highlight top 2 (usually qualifiers)
                            )}
                        >
                            <TableCell className="text-center font-bold text-white">
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center mx-auto",
                                    index === 0 ? "bg-unc-yellow text-black" : 
                                    index === 1 ? "bg-gray-300 text-black" : 
                                    index === 2 ? "bg-amber-700 text-white" : "text-white/50"
                                )}>
                                    {index + 1}°
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    {team.logoUrl ? (
                                        <img 
                                            src={team.logoUrl} 
                                            alt={team.name} 
                                            className="w-8 h-8 object-contain"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center text-xs font-bold text-white">
                                            {team.shortName?.substring(0, 2) || "EQ"}
                                        </div>
                                    )}
                                    <span className="font-bold text-white uppercase tracking-wide text-sm md:text-base">
                                        {team.name}
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell className="text-center font-black text-unc-yellow text-xl">
                                {team.points}
                            </TableCell>
                            <TableCell className="text-center font-bold text-white/80">
                                {team.goalDiff > 0 ? `+${team.goalDiff}` : team.goalDiff}
                            </TableCell>
                            <TableCell className="text-center font-bold text-white/60">
                                {team.matchesPlayed}
                            </TableCell>
                        </TableRow>
                    ))}
                    {teams.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-white/40 italic">
                                No hay datos disponibles aún.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
