"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sparkles, Trophy, Plus } from "lucide-react"
import { generateKnockoutStage } from "@/app/actions/transition-engine"
import { TournamentTree } from "@/components/bracket/tournament-tree"
import { CreateManualMatchDialog } from "@/components/admin/create-manual-match-dialog"
import { ResultDialog } from "@/components/admin/result-dialog"
import { deleteMatch } from "@/app/actions/delete-match"
import { useToast } from "@/hooks/use-toast"

interface Sport {
    id: string
    name: string
    icon: string | null
}

interface Team {
    id: string
    name: string
    shortName: string | null
    logoUrl: string | null
}

interface Match {
    id: string
    stage: string
    status: string
    homeTeam: Team | null
    visitorTeam: Team | null
    homeScore: number | null
    visitorScore: number | null
    homeTeamId: string | null
    visitorTeamId: string | null
    winnerGoesToMatchId: string | null
    winnerGoesToSlot: string | null
    sport: {
        name: string
        type: string
        icon: string | null
    }
}

interface FinalsManagerProps {
    sports: Sport[]
    matches: Match[]
    teams: Team[]
    selectedSportId: string
}

export function FinalsManager({ sports, matches, teams, selectedSportId }: FinalsManagerProps) {
    const router = useRouter()
    const [isGenerating, setIsGenerating] = useState(false)
    const [showCreateDialog, setShowCreateDialog] = useState(false)
    const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
    const [showEditDialog, setShowEditDialog] = useState(false)
    const { toast } = useToast()

    const hasAnyMatch = matches.length > 0

    const handleSportChange = (sportId: string) => {
        router.push(`/admin/finals?sport=${sportId}`)
    }

    const handleGenerateKnockout = async () => {
        if (!selectedSportId) return

        setIsGenerating(true)
        try {
            const result = await generateKnockoutStage(selectedSportId)

            if (result.success) {
                alert(`✅ ${'message' in result ? result.message : 'Eliminatorias generadas'}`)
                router.refresh()
            } else {
                alert(`❌ Error: ${'error' in result ? result.error : 'Error desconocido'}`)
            }
        } catch (error) {
            console.error(error)
            alert("Error al generar las eliminatorias")
        } finally {
            setIsGenerating(false)
        }
    }

    const handleEditMatch = (matchId: string) => {
        const match = matches.find(m => m.id === matchId)
        if (match) {
            setSelectedMatch(match)
            setShowEditDialog(true)
        }
    }

    const handleDeleteMatch = async (matchId: string) => {
        const confirmed = confirm("¿Estás seguro de que quieres eliminar este partido? Esta acción no se puede deshacer.")

        if (!confirmed) return

        try {
            const result = await deleteMatch(matchId)

            if (result.success) {
                toast({
                    title: "✅ Partido eliminado",
                    description: result.message,
                    className: "bg-green-600 text-white border-none"
                })
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudo eliminar el partido"
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error al intentar eliminar el partido"
            })
        }
    }

    return (
        <div className="space-y-6">
            {/* Sport Selector */}
            <Card>
                <CardHeader>
                    <CardTitle>Seleccionar Deporte</CardTitle>
                    <CardDescription>Elige el deporte para gestionar su fase final</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <Select value={selectedSportId} onValueChange={handleSportChange}>
                            <SelectTrigger className="w-full md:w-96">
                                <SelectValue placeholder="Selecciona un deporte" />
                            </SelectTrigger>
                            <SelectContent>
                                {sports.map(sport => (
                                    <SelectItem key={sport.id} value={sport.id}>
                                        {sport.icon} {sport.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => router.push("/admin/fixtures")}>
                                Ver Fixture Completo
                            </Button>
                            <Button variant="outline" onClick={() => setShowCreateDialog(true)}>
                                <Plus className="mr-2 h-4 w-4" />
                                Asignar Manualmente
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Empty State - No Matches */}
            {!hasAnyMatch && (
                <Card className="border-dashed">
                    <CardContent className="pt-12 pb-12">
                        <div className="text-center space-y-4">
                            <Trophy className="h-16 w-16 mx-auto text-gray-400" />
                            <div>
                                <h3 className="text-xl font-semibold mb-2">No hay eliminatorias generadas</h3>
                                <p className="text-gray-500 mb-6">
                                    Asegúrate de que todos los partidos de fase de grupos estén finalizados
                                </p>
                            </div>
                            <Button
                                onClick={handleGenerateKnockout}
                                disabled={isGenerating}
                                size="lg"
                                className="bg-unc-yellow text-black hover:bg-unc-orange"
                            >
                                <Sparkles className="mr-2 h-5 w-5" />
                                {isGenerating ? "Generando..." : "Generar Automáticamente"}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Bracket Visualization */}
            {hasAnyMatch && (
                <div className="bg-black/40 rounded-xl border border-gray-800 p-4 md:p-8 overflow-hidden">
                    <TournamentTree
                        matches={matches}
                        isAdmin={true}
                        onEditMatch={handleEditMatch}
                        onDeleteMatch={handleDeleteMatch}
                    />
                </div>
            )}

            {/* Manual Match Creation Dialog */}
            <CreateManualMatchDialog
                open={showCreateDialog}
                onOpenChange={setShowCreateDialog}
                sportId={selectedSportId}
                teams={teams}
            />

            {/* Edit Match Result Dialog */}
            <ResultDialog
                match={selectedMatch}
                open={showEditDialog}
                onOpenChange={(open) => {
                    setShowEditDialog(open)
                    if (!open) setSelectedMatch(null)
                }}
            />
        </div>
    )
}
