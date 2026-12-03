"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MatchesTable } from "@/components/admin/matches-table"
import { IndividualResultsTable } from "@/components/admin/individual-results-table"
import { Trophy, Medal, Filter } from "lucide-react"

interface Organization {
    id: string
    name: string
    shortName: string | null
}

interface ResultsClientProps {
    sports: Array<{ id: string; name: string; type: string }>
    matches: any[]
    individualResults: any[]
    organizations: Organization[]
}

export function ResultsClient({ sports, matches, individualResults, organizations }: ResultsClientProps) {
    const [selectedSportId, setSelectedSportId] = useState<string | null>(
        sports.length > 0 ? sports[0].id : null
    )

    // Get selected sport details
    const selectedSport = sports.find(s => s.id === selectedSportId)
    const isIndividualSport = selectedSport?.type === "INDIVIDUAL_EVENT"

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Carga de Resultados</h1>
                <p className="text-muted-foreground">
                    {isIndividualSport
                        ? "Registra los podios de las competencias individuales."
                        : "Selecciona un deporte y carga los resultados de los partidos."}
                </p>
            </div>

            {sports.length === 0 ? (
                <div className="text-center py-20 bg-card rounded-lg border">
                    <Trophy className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500 mb-2">No hay deportes registrados</h3>
                    <p className="text-gray-400">Crea deportes para comenzar.</p>
                </div>
            ) : (
                <>
                    {/* Sport Selector - Visual Tabs */}
                    <Tabs
                        value={selectedSportId || undefined}
                        onValueChange={setSelectedSportId}
                        className="w-full"
                    >
                        <TabsList className="grid w-full gap-2 h-auto p-2 bg-muted/50" style={{
                            gridTemplateColumns: `repeat(${Math.min(sports.length, 4)}, 1fr)`
                        }}>
                            {sports.map(sport => (
                                <TabsTrigger
                                    key={sport.id}
                                    value={sport.id}
                                    className="relative px-4 py-3 data-[state=active]:bg-unc-fire data-[state=active]:text-white font-semibold"
                                >
                                    {sport.type === "INDIVIDUAL_EVENT" ? (
                                        <Medal className="h-4 w-4 mr-2 inline" />
                                    ) : (
                                        <Trophy className="h-4 w-4 mr-2 inline" />
                                    )}
                                    {sport.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        {/* Content for each sport */}
                        {sports.map(sport => (
                            <TabsContent key={sport.id} value={sport.id} className="mt-6">
                                {sport.type === "INDIVIDUAL_EVENT" ? (
                                    <IndividualResultsTable
                                        sport={sport}
                                        results={individualResults.filter(r => r.sportId === sport.id)}
                                        organizations={organizations}
                                    />
                                ) : (
                                    <MatchesTable
                                        matches={matches}
                                        selectedSportId={sport.id}
                                    />
                                )}
                            </TabsContent>
                        ))}
                    </Tabs>
                </>
            )}

            {/* Info Card */}
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    {isIndividualSport ? (
                        <Medal className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    ) : (
                        <Filter className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    )}
                    <div>
                        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                            {isIndividualSport ? "Podio Automático" : "Flujo Optimizado de Carga"}
                        </h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                            {isIndividualSport ? (
                                <>
                                    <strong>Paso 1:</strong> Haz clic en "Registrar Podio". <br />
                                    <strong>Paso 2:</strong> Selecciona 🥇 Oro, 🥈 Plata y 🥉 Bronce. <br />
                                    <strong>Paso 3:</strong> Los puntos (100/75/50) se suman automáticamente. <br />
                                    ¡La regla de Punto Muerto se aplica automáticamente!
                                </>
                            ) : (
                                <>
                                    <strong>Paso 1:</strong> Selecciona el deporte en las pestañas. <br />
                                    <strong>Paso 2:</strong> Encuentra el partido en la tabla. <br />
                                    <strong>Paso 3:</strong> Haz clic en "Cargar Resultado" e ingresa los goles. <br />
                                    ¡Listo! No más búsqueda en listas gigantes.
                                </>
                            )}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
