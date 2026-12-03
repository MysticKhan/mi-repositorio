"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PodiumDialog } from "./podium-dialog"
import { Trophy, Medal, Trash2 } from "lucide-react"
import { deletePodium } from "@/app/actions/podium"
import { useRouter } from "next/navigation"

interface Organization {
    id: string
    name: string
    shortName: string | null
}

interface IndividualResult {
    id: string
    sportId: string
    eventName: string | null
    gender: string
    goldOrganization?: Organization | null
    silverOrganization?: Organization | null
    bronzeOrganization?: Organization | null
    goldOrganizationId: string
    silverOrganizationId: string
    bronzeOrganizationId: string
    goldAthleteName?: string | null
    silverAthleteName?: string | null
    bronzeAthleteName?: string | null
}

interface IndividualResultsTableProps {
    sport: { id: string; name: string }
    results: IndividualResult[]
    organizations: Organization[]
}

export function IndividualResultsTable({ sport, results, organizations }: IndividualResultsTableProps) {
    const router = useRouter()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [selectedEvent, setSelectedEvent] = useState<string | undefined>(undefined)
    const [selectedPodium, setSelectedPodium] = useState<IndividualResult | null>(null)

    const getOrgDisplay = (org?: Organization | null) => {
        if (!org) return "N/A"
        return org.shortName || org.name
    }

    const getGenderLabel = (gender: string) => {
        switch (gender) {
            case "MALE": return "🚹 Masculino"
            case "FEMALE": return "🚺 Femenino"
            case "MIXED": return "⚧ Mixto"
            default: return gender
        }
    }

    const handleRegisterPodium = (eventName?: string, existingResult?: IndividualResult) => {
        setSelectedEvent(eventName)
        setSelectedPodium(existingResult || null)
        setDialogOpen(true)
    }

    const handleDeletePodium = async (podiumId: string, eventName: string | null) => {
        if (!confirm(`¿Estás seguro de eliminar el podio de ${eventName || sport.name}? Esta acción no se puede deshacer.`)) {
            return
        }

        const result = await deletePodium(podiumId)

        if (result.success) {
            alert("✅ Podio eliminado correctamente")
            router.refresh()
        } else {
            alert(`❌ Error: ${result.error || "Error al eliminar el podio"}`)
        }
    }

    return (
        <>
            <div className="space-y-4">
                {results.length === 0 ? (
                    // Empty State - No results yet
                    <Card className="border-dashed border-2">
                        <CardContent className="flex flex-col items-center justify-center py-12">
                            <Trophy className="h-16 w-16 text-gray-400 mb-4" />
                            <h3 className="text-xl font-bold text-gray-500 mb-2">
                                No hay resultados registrados
                            </h3>
                            <p className="text-gray-400 mb-6 text-center max-w-md">
                                Registra el primer podio para {sport.name}
                            </p>
                            <Button
                                size="lg"
                                onClick={() => handleRegisterPodium()}
                                className="bg-unc-fire hover:bg-unc-orange"
                            >
                                <Medal className="mr-2 h-5 w-5" />
                                🏅 Registrar Podio
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    // Results List
                    <>
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-bold">Podios Registrados</h3>
                                <p className="text-sm text-muted-foreground">
                                    {results.length} {results.length === 1 ? "podio" : "podios"}
                                </p>
                            </div>
                            <Button
                                onClick={() => handleRegisterPodium()}
                                className="bg-unc-fire hover:bg-unc-orange"
                            >
                                <Medal className="mr-2 h-4 w-4" />
                                Registrar Nuevo Podio
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {results.map((result) => (
                                <Card key={result.id} className="overflow-hidden">
                                    <CardHeader className="bg-gradient-to-r from-unc-yellow/10 to-unc-orange/10">
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Trophy className="h-5 w-5 text-unc-yellow" />
                                            {result.eventName || sport.name}
                                        </CardTitle>
                                        <CardDescription className="flex items-center gap-2">
                                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                                                ✅ Completo
                                            </Badge>
                                            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                                                {getGenderLabel(result.gender)}
                                            </Badge>
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-3">
                                        {/* Gold */}
                                        <div className="flex items-center gap-3 p-2 rounded bg-yellow-50 dark:bg-yellow-950/20">
                                            <span className="text-3xl">🥇</span>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm">{getOrgDisplay(result.goldOrganization)}</p>
                                                {result.goldAthleteName && (
                                                    <p className="text-xs text-muted-foreground italic">{result.goldAthleteName}</p>
                                                )}
                                                <p className="text-xs text-yellow-700 dark:text-yellow-500 font-semibold">100 pts</p>
                                            </div>
                                        </div>

                                        {/* Silver */}
                                        <div className="flex items-center gap-3 p-2 rounded bg-gray-50 dark:bg-gray-950/20">
                                            <span className="text-3xl">🥈</span>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm">{getOrgDisplay(result.silverOrganization)}</p>
                                                {result.silverAthleteName && (
                                                    <p className="text-xs text-muted-foreground italic">{result.silverAthleteName}</p>
                                                )}
                                                <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">75 pts</p>
                                            </div>
                                        </div>

                                        {/* Bronze */}
                                        <div className="flex items-center gap-3 p-2 rounded bg-orange-50 dark:bg-orange-950/20">
                                            <span className="text-3xl">🥉</span>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm">{getOrgDisplay(result.bronzeOrganization)}</p>
                                                {result.bronzeAthleteName && (
                                                    <p className="text-xs text-muted-foreground italic">{result.bronzeAthleteName}</p>
                                                )}
                                                <p className="text-xs text-orange-700 dark:text-orange-500 font-semibold">50 pts</p>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2 mt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleRegisterPodium(result.eventName || undefined, result)}
                                                className="flex-1"
                                            >
                                                Editar Podio
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleDeletePodium(result.id, result.eventName)}
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </>
                )}

                {/* Info Card */}
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                            <Medal className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                                <p className="font-semibold mb-1">Puntuación Automática</p>
                                <p>
                                    🥇 Oro: <strong>100 pts</strong> |
                                    🥈 Plata: <strong>75 pts</strong> |
                                    🥉 Bronce: <strong>50 pts</strong>
                                </p>
                                <p className="mt-2 text-xs">
                                    <strong>Regla Punto Muerto:</strong> Si una organización gana varias medallas en este deporte,
                                    solo se contará la de mayor valor en la tabla general.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Podium Dialog */}
            <PodiumDialog
                sport={sport}
                eventName={selectedEvent}
                existingPodium={selectedPodium ? {
                    goldOrganizationId: selectedPodium.goldOrganizationId,
                    silverOrganizationId: selectedPodium.silverOrganizationId,
                    bronzeOrganizationId: selectedPodium.bronzeOrganizationId,
                    goldAthleteName: selectedPodium.goldAthleteName || undefined,
                    silverAthleteName: selectedPodium.silverAthleteName || undefined,
                    bronzeAthleteName: selectedPodium.bronzeAthleteName || undefined,
                    gender: selectedPodium.gender
                } : null}
                organizations={organizations}
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </>
    )
}
