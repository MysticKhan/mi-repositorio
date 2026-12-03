"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { createManualMatch } from "@/app/actions/create-manual-match"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { MatchStage } from "@prisma/client"

interface Team {
    id: string
    name: string
    shortName: string | null
    logoUrl: string | null
}

interface CreateManualMatchDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    sportId: string
    teams: Team[]
}

export function CreateManualMatchDialog({
    open,
    onOpenChange,
    sportId,
    teams
}: CreateManualMatchDialogProps) {
    const [stage, setStage] = useState<MatchStage>(MatchStage.SEMI_FINAL)
    const [homeTeamId, setHomeTeamId] = useState("")
    const [visitorTeamId, setVisitorTeamId] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    // Reset form when dialog opens
    useEffect(() => {
        if (open) {
            setStage(MatchStage.SEMI_FINAL)
            setHomeTeamId("")
            setVisitorTeamId("")
        }
    }, [open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!homeTeamId || !visitorTeamId) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes seleccionar ambos equipos"
            })
            return
        }

        if (homeTeamId === visitorTeamId) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Los equipos deben ser diferentes"
            })
            return
        }

        setIsSubmitting(true)

        try {
            const result = await createManualMatch(sportId, stage, homeTeamId, visitorTeamId)

            if (result.success) {
                toast({
                    title: "✅ Partido creado",
                    description: result.message,
                    className: "bg-green-600 text-white border-none"
                })
                onOpenChange(false)
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudo crear el partido"
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error inesperado"
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    const getStageLabel = (stage: MatchStage) => {
        switch (stage) {
            case MatchStage.REPECHAJE:
                return "Repechaje"
            case MatchStage.SEMI_FINAL:
                return "Semifinal"
            case MatchStage.THIRD_PLACE:
                return "Tercer Puesto"
            case MatchStage.FINAL:
                return "Final"
            default:
                return stage
        }
    }

    const getTeamDisplay = (team: Team) => {
        return team.shortName || team.name
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl">
                        Crear Partido Manual
                    </DialogTitle>
                    <DialogDescription>
                        Agrega un partido de fase final manualmente
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Stage Selector */}
                    <div className="space-y-2">
                        <Label htmlFor="stage">Fase</Label>
                        <Select
                            value={stage}
                            onValueChange={(value) => setStage(value as MatchStage)}
                            disabled={isSubmitting}
                        >
                            <SelectTrigger id="stage">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={MatchStage.REPECHAJE}>
                                    {getStageLabel(MatchStage.REPECHAJE)}
                                </SelectItem>
                                <SelectItem value={MatchStage.SEMI_FINAL}>
                                    {getStageLabel(MatchStage.SEMI_FINAL)}
                                </SelectItem>
                                <SelectItem value={MatchStage.THIRD_PLACE}>
                                    {getStageLabel(MatchStage.THIRD_PLACE)}
                                </SelectItem>
                                <SelectItem value={MatchStage.FINAL}>
                                    {getStageLabel(MatchStage.FINAL)}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Home Team Selector */}
                    <div className="space-y-2">
                        <Label htmlFor="homeTeam">Equipo Local</Label>
                        <Select
                            value={homeTeamId}
                            onValueChange={setHomeTeamId}
                            disabled={isSubmitting}
                        >
                            <SelectTrigger id="homeTeam">
                                <SelectValue placeholder="Selecciona el equipo local" />
                            </SelectTrigger>
                            <SelectContent>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id}>
                                        {team.logoUrl && (
                                            <img
                                                src={team.logoUrl}
                                                alt={team.name}
                                                className="inline-block w-5 h-5 mr-2 object-contain"
                                            />
                                        )}
                                        {getTeamDisplay(team)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Visitor Team Selector */}
                    <div className="space-y-2">
                        <Label htmlFor="visitorTeam">Equipo Visitante</Label>
                        <Select
                            value={visitorTeamId}
                            onValueChange={setVisitorTeamId}
                            disabled={isSubmitting}
                        >
                            <SelectTrigger id="visitorTeam">
                                <SelectValue placeholder="Selecciona el equipo visitante" />
                            </SelectTrigger>
                            <SelectContent>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id}>
                                        {team.logoUrl && (
                                            <img
                                                src={team.logoUrl}
                                                alt={team.name}
                                                className="inline-block w-5 h-5 mr-2 object-contain"
                                            />
                                        )}
                                        {getTeamDisplay(team)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Preview */}
                    {homeTeamId && visitorTeamId && (
                        <div className="bg-gradient-to-r from-blue-50 to-red-50 dark:from-blue-950/20 dark:to-red-950/20 rounded-lg p-4 border">
                            <div className="text-center space-y-2">
                                <p className="text-sm text-muted-foreground font-semibold">
                                    {getStageLabel(stage)}
                                </p>
                                <p className="font-bold">
                                    {getTeamDisplay(teams.find(t => t.id === homeTeamId)!)}
                                    {" vs "}
                                    {getTeamDisplay(teams.find(t => t.id === visitorTeamId)!)}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Submit Buttons */}
                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                            className="flex-1"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting || !homeTeamId || !visitorTeamId}
                            className="flex-1 bg-unc-fire hover:bg-unc-orange"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creando...
                                </>
                            ) : (
                                "Crear Partido"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
