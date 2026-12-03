"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResultDialog } from "./result-dialog"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Calendar, Trophy } from "lucide-react"

interface Match {
    id: string
    homeTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
    visitorTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
    homeTeamId?: string | null
    visitorTeamId?: string | null
    sport: { id: string; name: string; type: string }
    date: string
    stage: string
    groupName?: string | null
    status: string
    homeScore?: number | null
    visitorScore?: number | null
}

interface MatchesTableProps {
    matches: Match[]
    selectedSportId: string | null
}

export function MatchesTable({ matches, selectedSportId }: MatchesTableProps) {
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)

    // Filter matches by selected sport
    const filteredMatches = selectedSportId
        ? matches.filter(m => m.sport.id === selectedSportId)
        : matches

    const getStageLabel = (stage: string, groupName?: string | null) => {
        let label = stage
        if (stage === "GROUP_STAGE") label = "Fase de Grupos"
        else if (stage === "REPECHAJE") label = "Repechaje"
        else if (stage === "SEMI_FINAL") label = "Semifinal"
        else if (stage === "THIRD_PLACE") label = "3er Puesto"
        else if (stage === "FINAL") label = "Final"

        return groupName ? `${label} - ${groupName}` : label
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">Pendiente</Badge>
            case "IN_PROGRESS":
                return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">En Curso</Badge>
            case "FINISHED":
                return <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300">Finalizado</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    const getActionButton = (match: Match) => {
        if (match.status === "PENDING") {
            return (
                <Button
                    size="sm"
                    className="bg-unc-fire hover:bg-unc-orange text-white"
                    onClick={() => {
                        setSelectedMatch(match)
                        setDialogOpen(true)
                    }}
                >
                    Cargar Resultado
                </Button>
            )
        } else if (match.status === "FINISHED") {
            return (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                        setSelectedMatch(match)
                        setDialogOpen(true)
                    }}
                >
                    Editar
                </Button>
            )
        } else {
            return (
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                        setSelectedMatch(match)
                        setDialogOpen(true)
                    }}
                >
                    Actualizar
                </Button>
            )
        }
    }

    const getTeamDisplay = (team?: typeof matches[0]["homeTeam"]) => {
        if (!team) return "TBD"
        return team.shortName || team.name
    }

    const isToday = (dateString: string) => {
        const matchDate = new Date(dateString)
        const today = new Date()
        return matchDate.toDateString() === today.toDateString()
    }

    return (
        <>
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fase / Grupo</TableHead>
                            <TableHead>Encuentro</TableHead>
                            <TableHead className="hidden md:table-cell">Fecha / Hora</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-center">Resultado</TableHead>
                            <TableHead className="text-right">Acción</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredMatches.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-3">
                                        <Trophy className="h-12 w-12 text-gray-400" />
                                        <p>No hay partidos programados para este deporte</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredMatches.map((match) => (
                                <TableRow
                                    key={match.id}
                                    className={isToday(match.date) ? "bg-blue-50/50 dark:bg-blue-950/20" : ""}
                                >
                                    {/* Stage/Group */}
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm">{getStageLabel(match.stage, match.groupName)}</span>
                                            {isToday(match.date) && (
                                                <Badge variant="outline" className="w-fit text-xs bg-blue-100 text-blue-700 border-blue-300">
                                                    Hoy
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>

                                    {/* Matchup */}
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            {/* Home Team */}
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                {match.homeTeam?.logoUrl ? (
                                                    <img
                                                        src={match.homeTeam.logoUrl}
                                                        alt={match.homeTeam.name}
                                                        className="w-6 h-6 object-contain flex-shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                                                )}
                                                <span className="text-sm font-medium truncate">
                                                    {getTeamDisplay(match.homeTeam)}
                                                </span>
                                            </div>

                                            <span className="text-xs text-muted-foreground font-bold">vs</span>

                                            {/* Visitor Team */}
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                {match.visitorTeam?.logoUrl ? (
                                                    <img
                                                        src={match.visitorTeam.logoUrl}
                                                        alt={match.visitorTeam.name}
                                                        className="w-6 h-6 object-contain flex-shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                                                )}
                                                <span className="text-sm font-medium truncate">
                                                    {getTeamDisplay(match.visitorTeam)}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Date/Time */}
                                    <TableCell className="hidden md:table-cell">
                                        <div className="flex flex-col text-sm">
                                            <span className="font-medium">
                                                {format(new Date(match.date), "dd MMM", { locale: es })}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {format(new Date(match.date), "HH:mm")}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        {getStatusBadge(match.status)}
                                    </TableCell>

                                    {/* Result */}
                                    <TableCell className="text-center">
                                        {match.status === "FINISHED" && match.homeScore !== null && match.visitorScore !== null ? (
                                            <span className="font-bold text-lg">
                                                {match.homeScore} - {match.visitorScore}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">-</span>
                                        )}
                                    </TableCell>

                                    {/* Action */}
                                    <TableCell className="text-right">
                                        {getActionButton(match)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Result Dialog */}
            <ResultDialog
                match={selectedMatch}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </>
    )
}
