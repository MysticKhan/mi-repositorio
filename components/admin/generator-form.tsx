"use client"

import { useState } from "react"
import { Sport, Organization } from "@prisma/client"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, Users, Trophy } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { generateGroupFixture } from "@/app/actions/generator"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"

interface GeneratorFormProps {
    sports: Sport[]
    organizations: Organization[]
}

interface GroupConfig {
    name: string
    teamIds: string[]
}

export function GeneratorForm({ sports, organizations }: GeneratorFormProps) {
    const { toast } = useToast()
    const [selectedSport, setSelectedSport] = useState<string>("")
    const [groups, setGroups] = useState<GroupConfig[]>([
        { name: "Grupo A", teamIds: [] },
        { name: "Grupo B", teamIds: [] }
    ])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const addGroup = () => {
        const nextLetter = String.fromCharCode(65 + groups.length) // A, B, C...
        setGroups([...groups, { name: `Grupo ${nextLetter}`, teamIds: [] }])
    }

    const removeGroup = (index: number) => {
        const newGroups = groups.filter((_, i) => i !== index)
        setGroups(newGroups)
    }

    const toggleTeamInGroup = (groupIndex: number, teamId: string) => {
        const newGroups = [...groups]
        const currentTeams = newGroups[groupIndex].teamIds

        if (currentTeams.includes(teamId)) {
            newGroups[groupIndex].teamIds = currentTeams.filter(id => id !== teamId)
        } else {
            // Check if team is already in another group
            const isUsed = groups.some((g, i) => i !== groupIndex && g.teamIds.includes(teamId))
            if (isUsed) {
                toast({
                    variant: "destructive",
                    title: "Equipo ya asignado",
                    description: "Este equipo ya está en otro grupo."
                })
                return
            }
            newGroups[groupIndex].teamIds = [...currentTeams, teamId]
        }
        setGroups(newGroups)
    }

    const handleGenerate = async () => {
        if (!selectedSport) {
            toast({ variant: "destructive", title: "Error", description: "Selecciona un deporte." })
            return
        }

        // Validate groups
        for (const group of groups) {
            if (group.teamIds.length < 2) {
                toast({
                    variant: "destructive",
                    title: "Grupo incompleto",
                    description: `${group.name} debe tener al menos 2 equipos.`
                })
                return
            }
        }

        setIsSubmitting(true)
        try {
            // Convert to Record<string, string[]>
            const groupsData: Record<string, string[]> = {}
            groups.forEach(g => {
                groupsData[g.name] = g.teamIds
            })

            const result = await generateGroupFixture(selectedSport, groupsData)

            if (result.success) {
                toast({
                    title: "¡Fixture Generado!",
                    description: result.message,
                    className: "bg-green-600 text-white border-none"
                })
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.message
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error inesperado."
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-8">
            {/* Sport Selector */}
            <div className="max-w-md">
                <Label>Deporte</Label>
                <Select value={selectedSport} onValueChange={setSelectedSport}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecciona un deporte..." />
                    </SelectTrigger>
                    <SelectContent>
                        {sports.map(sport => (
                            <SelectItem key={sport.id} value={sport.id}>
                                {sport.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Groups Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {groups.map((group, index) => (
                    <Card key={index} className="border-2 border-dashed border-gray-200 hover:border-blue-500 transition-colors">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={group.name}
                                    onChange={(e) => {
                                        const newGroups = [...groups]
                                        newGroups[index].name = e.target.value
                                        setGroups(newGroups)
                                    }}
                                    className="h-8 font-bold w-32"
                                />
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeGroup(index)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-3 text-xs text-muted-foreground font-medium">
                                {group.teamIds.length} Equipos seleccionados
                            </div>
                            <ScrollArea className="h-[200px] pr-4">
                                <div className="space-y-2">
                                    {organizations.map(org => {
                                        const isSelected = group.teamIds.includes(org.id)
                                        const isInOtherGroup = groups.some((g, i) => i !== index && g.teamIds.includes(org.id))

                                        if (isInOtherGroup && !isSelected) return null // Hide teams already in other groups

                                        return (
                                            <div key={org.id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`${index}-${org.id}`}
                                                    checked={isSelected}
                                                    onCheckedChange={() => toggleTeamInGroup(index, org.id)}
                                                />
                                                <label
                                                    htmlFor={`${index}-${org.id}`}
                                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                                >
                                                    {org.name}
                                                </label>
                                            </div>
                                        )
                                    })}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                ))}

                {/* Add Group Button */}
                <Button
                    variant="outline"
                    className="h-full min-h-[300px] border-2 border-dashed flex flex-col gap-2 hover:bg-gray-50"
                    onClick={addGroup}
                >
                    <Plus className="h-8 w-8 text-muted-foreground" />
                    <span className="text-muted-foreground font-medium">Agregar Grupo</span>
                </Button>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end pt-6 border-t">
                <Button
                    size="lg"
                    onClick={handleGenerate}
                    disabled={isSubmitting || !selectedSport}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8"
                >
                    {isSubmitting ? "Generando..." : "Generar Fixture Automático"}
                </Button>
            </div>
        </div>
    )
}
