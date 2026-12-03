"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"

interface Sport {
    id: string
    name: string
}

interface FixtureFiltersProps {
    sports: Sport[]
}

const STAGE_OPTIONS = [
    { value: "GROUP_STAGE", label: "Fase de Grupos" },
    { value: "REPECHAJE", label: "Repechaje" },
    { value: "SEMI_FINAL", label: "Semifinal" },
    { value: "THIRD_PLACE", label: "Tercer Lugar" },
    { value: "FINAL", label: "Final" }
]

const GROUP_OPTIONS = [
    { value: "A", label: "Grupo A" },
    { value: "B", label: "Grupo B" },
    { value: "C", label: "Grupo C" },
    { value: "D", label: "Grupo D" },
    { value: "E", label: "Grupo E" }
]

export function FixtureFilters({ sports }: FixtureFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const currentSportId = searchParams.get("sportId") || ""
    const currentStage = searchParams.get("stage") || ""
    const currentGroup = searchParams.get("group") || ""

    const updateFilters = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())

        if (value) {
            params.set(key, value)
        } else {
            params.delete(key)
        }

        router.push(`?${params.toString()}`)
    }

    const clearFilters = () => {
        router.push("/admin/fixtures")
    }

    const hasActiveFilters = currentSportId || currentStage || currentGroup

    return (
        <div className="space-y-4 p-4 bg-card border rounded-lg">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Filtrar Eventos</h3>
                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="h-8 px-2 text-xs"
                    >
                        <X className="mr-1 h-3 w-3" />
                        Limpiar Filtros
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Sport Filter */}
                <div className="space-y-2">
                    <Label htmlFor="sport-filter" className="text-xs">Deporte</Label>
                    <Select
                        value={currentSportId}
                        onValueChange={(value) => updateFilters("sportId", value)}
                    >
                        <SelectTrigger id="sport-filter">
                            <SelectValue placeholder="Todos los deportes" />
                        </SelectTrigger>
                        <SelectContent>
                            {sports.map((sport) => (
                                <SelectItem key={sport.id} value={sport.id}>
                                    {sport.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Stage Filter */}
                <div className="space-y-2">
                    <Label htmlFor="stage-filter" className="text-xs">Fase</Label>
                    <Select
                        value={currentStage}
                        onValueChange={(value) => updateFilters("stage", value)}
                    >
                        <SelectTrigger id="stage-filter">
                            <SelectValue placeholder="Todas las fases" />
                        </SelectTrigger>
                        <SelectContent>
                            {STAGE_OPTIONS.map((stage) => (
                                <SelectItem key={stage.value} value={stage.value}>
                                    {stage.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Group Filter */}
                <div className="space-y-2">
                    <Label htmlFor="group-filter" className="text-xs">Grupo</Label>
                    <Select
                        value={currentGroup}
                        onValueChange={(value) => updateFilters("group", value)}
                    >
                        <SelectTrigger id="group-filter">
                            <SelectValue placeholder="Todos los grupos" />
                        </SelectTrigger>
                        <SelectContent>
                            {GROUP_OPTIONS.map((group) => (
                                <SelectItem key={group.value} value={group.value}>
                                    {group.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 pt-2 border-t">
                    <span className="text-xs text-muted-foreground">Filtros activos:</span>
                    {currentSportId && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                            <span>
                                {sports.find(s => s.id === currentSportId)?.name || "Deporte"}
                            </span>
                            <button
                                onClick={() => updateFilters("sportId", "")}
                                className="hover:bg-primary/20 rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                    {currentStage && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                            <span>
                                {STAGE_OPTIONS.find(s => s.value === currentStage)?.label || "Fase"}
                            </span>
                            <button
                                onClick={() => updateFilters("stage", "")}
                                className="hover:bg-primary/20 rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                    {currentGroup && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                            <span>Grupo {currentGroup}</span>
                            <button
                                onClick={() => updateFilters("group", "")}
                                className="hover:bg-primary/20 rounded-full p-0.5"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
