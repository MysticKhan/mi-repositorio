"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { processMatchResult } from "@/app/actions/submit-result"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface ResultDialogProps {
    match: {
        id: string
        homeTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
        visitorTeam?: { name: string; shortName: string | null; logoUrl: string | null } | null
        sport: { name: string; type: string }
        homeScore?: number | null
        visitorScore?: number | null
        status: string
        homeTeamId?: string | null
        visitorTeamId?: string | null
    } | null
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function ResultDialog({ match, open, onOpenChange }: ResultDialogProps) {
    const [homeScore, setHomeScore] = useState("")
    const [visitorScore, setVisitorScore] = useState("")
    const [isWalkover, setIsWalkover] = useState(false)
    const [walkoverWinnerId, setWalkoverWinnerId] = useState<string>("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    // Reset form when match changes or dialog opens
    useEffect(() => {
        if (match && open) {
            setHomeScore(match.homeScore?.toString() || "")
            setVisitorScore(match.visitorScore?.toString() || "")
            setIsWalkover(false)
            setWalkoverWinnerId("")
        }
    }, [match, open])

    // Get default W.O. score based on sport
    const getWalkoverScore = (sportName: string): number => {
        const name = sportName.toLowerCase()
        if (name.includes("futsal") || name.includes("fútbol")) return 2
        if (name.includes("volley") || name.includes("basket")) return 10
        if (name.includes("handball")) return 5
        return 1
    }

    // Auto-fill W.O. scores when winner is selected
    useEffect(() => {
        if (isWalkover && walkoverWinnerId && match) {
            const woScore = getWalkoverScore(match.sport.name)

            if (walkoverWinnerId === match.homeTeamId) {
                setHomeScore(woScore.toString())
                setVisitorScore("0")
            } else {
                setHomeScore("0")
                setVisitorScore(woScore.toString())
            }
        } else if (!isWalkover) {
            // Reset to previous values or empty when W.O. is unchecked
            if (match && open) {
                setHomeScore(match.homeScore?.toString() || "")
                setVisitorScore(match.visitorScore?.toString() || "")
            }
        }
    }, [isWalkover, walkoverWinnerId, match, open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!match) return

        // Validate W.O. winner selection
        if (isWalkover && !walkoverWinnerId) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes seleccionar qué equipo ganó por W.O."
            })
            return
        }

        const home = parseInt(homeScore)
        const visitor = parseInt(visitorScore)

        if (isNaN(home) || isNaN(visitor)) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes ingresar puntajes válidos"
            })
            return
        }

        if (home < 0 || visitor < 0) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Los puntajes no pueden ser negativos"
            })
            return
        }

        setIsSubmitting(true)

        try {
            const result = await processMatchResult(
                match.id,
                home,
                visitor,
                isWalkover,
                walkoverWinnerId || undefined
            )

            if (result.success) {
                toast({
                    title: "✅ Resultado cargado",
                    description: `${match.homeTeam?.shortName || match.homeTeam?.name} ${home} - ${visitor} ${match.visitorTeam?.shortName || match.visitorTeam?.name}`,
                    className: "bg-green-600 text-white border-none"
                })
                onOpenChange(false)
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudo guardar el resultado"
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

    if (!match) return null

    const getTeamDisplay = (team: typeof match.homeTeam) => {
        if (!team) return "TBD"
        return team.shortName || team.name
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-2xl">
                        {match.status === "FINISHED" ? "Editar Resultado" : "Cargar Resultado"}
                    </DialogTitle>
                    <DialogDescription>
                        {match.sport.name} - {match.status === "FINISHED" ? "Actualiza" : "Registra"} el marcador final
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Team Matchup Display */}
                    <div className="bg-gradient-to-r from-blue-50 to-red-50 dark:from-blue-950/20 dark:to-red-950/20 rounded-lg p-4 border">
                        <div className="flex items-center justify-between gap-4">
                            {/* Home Team */}
                            <div className="flex-1 flex flex-col items-center text-center">
                                {match.homeTeam?.logoUrl ? (
                                    <img
                                        src={match.homeTeam.logoUrl}
                                        alt={match.homeTeam.name}
                                        className="w-16 h-16 object-contain mb-2"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-2">
                                        <span className="text-2xl">🏠</span>
                                    </div>
                                )}
                                <p className="font-bold text-sm">{getTeamDisplay(match.homeTeam)}</p>
                                <p className="text-xs text-muted-foreground">Local</p>
                            </div>

                            <div className="text-2xl font-black text-muted-foreground">VS</div>

                            {/* Visitor Team */}
                            <div className="flex-1 flex flex-col items-center text-center">
                                {match.visitorTeam?.logoUrl ? (
                                    <img
                                        src={match.visitorTeam.logoUrl}
                                        alt={match.visitorTeam.name}
                                        className="w-16 h-16 object-contain mb-2"
                                    />
                                ) : (
                                    <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-2">
                                        <span className="text-2xl">✈️</span>
                                    </div>
                                )}
                                <p className="font-bold text-sm">{getTeamDisplay(match.visitorTeam)}</p>
                                <p className="text-xs text-muted-foreground">Visitante</p>
                            </div>
                        </div>
                    </div>

                    {/* W.O. Checkbox */}
                    <div className="flex items-center space-x-2 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <Checkbox
                            id="walkover"
                            checked={isWalkover}
                            onCheckedChange={(checked) => {
                                setIsWalkover(checked as boolean)
                                if (!checked) setWalkoverWinnerId("")
                            }}
                            disabled={isSubmitting}
                        />
                        <div className="flex-1">
                            <Label
                                htmlFor="walkover"
                                className="text-sm font-medium cursor-pointer"
                            >
                                Walkover (W.O.)
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                Un equipo no se presentó o fue descalificado
                            </p>
                        </div>
                    </div>

                    {/* W.O. Winner Selector */}
                    {isWalkover && (
                        <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
                            <Label className="text-sm font-semibold mb-3 block">
                                ¿Qué equipo ganó por W.O.?
                            </Label>
                            <RadioGroup value={walkoverWinnerId} onValueChange={setWalkoverWinnerId}>
                                <div className="flex items-center space-x-2 p-2 rounded hover:bg-white/50 cursor-pointer">
                                    <RadioGroupItem value={match.homeTeamId || ""} id="home-wo" />
                                    <Label htmlFor="home-wo" className="cursor-pointer flex-1">
                                        🏠 <strong>{getTeamDisplay(match.homeTeam)}</strong> (Local presenta / Visitante ausente)
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2 p-2 rounded hover:bg-white/50 cursor-pointer">
                                    <RadioGroupItem value={match.visitorTeamId || ""} id="visitor-wo" />
                                    <Label htmlFor="visitor-wo" className="cursor-pointer flex-1">
                                        ✈️ <strong>{getTeamDisplay(match.visitorTeam)}</strong> (Visitante presenta / Local ausente)
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>
                    )}

                    {/* Score Inputs */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="homeScore">Goles Local</Label>
                            <Input
                                id="homeScore"
                                type="number"
                                min="0"
                                value={homeScore}
                                onChange={(e) => setHomeScore(e.target.value)}
                                placeholder="0"
                                className="text-2xl font-bold text-center"
                                disabled={isSubmitting || isWalkover}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="visitorScore">Goles Visitante</Label>
                            <Input
                                id="visitorScore"
                                type="number"
                                min="0"
                                value={visitorScore}
                                onChange={(e) => setVisitorScore(e.target.value)}
                                placeholder="0"
                                className="text-2xl font-bold text-center"
                                disabled={isSubmitting || isWalkover}
                                required
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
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
                            disabled={isSubmitting}
                            className="flex-1 bg-unc-fire hover:bg-unc-orange"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar Resultado"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
