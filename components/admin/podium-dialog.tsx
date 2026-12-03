"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"
import { registerPodium } from "@/app/actions/podium"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface Organization {
    id: string
    name: string
    shortName: string | null
}

interface PodiumDialogProps {
    sport: { id: string; name: string }
    eventName?: string
    existingPodium?: {
        goldOrganizationId: string
        silverOrganizationId: string
        bronzeOrganizationId: string
        goldAthleteName?: string
        silverAthleteName?: string
        bronzeAthleteName?: string
        gender?: string
    } | null
    organizations: Organization[]
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function PodiumDialog({
    sport,
    eventName,
    existingPodium,
    organizations,
    open,
    onOpenChange
}: PodiumDialogProps) {
    const [gender, setGender] = useState<"MALE" | "FEMALE" | "MIXED">("MALE")
    const [goldOrgId, setGoldOrgId] = useState("")
    const [silverOrgId, setSilverOrgId] = useState("")
    const [bronzeOrgId, setBronzeOrgId] = useState("")
    const [goldAthleteName, setGoldAthleteName] = useState("")
    const [silverAthleteName, setSilverAthleteName] = useState("")
    const [bronzeAthleteName, setBronzeAthleteName] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    // Reset or populate form when dialog opens
    useEffect(() => {
        if (open) {
            if (existingPodium) {
                setGender((existingPodium.gender as "MALE" | "FEMALE" | "MIXED") || "MALE")
                setGoldOrgId(existingPodium.goldOrganizationId)
                setSilverOrgId(existingPodium.silverOrganizationId)
                setBronzeOrgId(existingPodium.bronzeOrganizationId)
                setGoldAthleteName(existingPodium.goldAthleteName || "")
                setSilverAthleteName(existingPodium.silverAthleteName || "")
                setBronzeAthleteName(existingPodium.bronzeAthleteName || "")
            } else {
                setGender("MALE")
                setGoldOrgId("")
                setSilverOrgId("")
                setBronzeOrgId("")
                setGoldAthleteName("")
                setSilverAthleteName("")
                setBronzeAthleteName("")
            }
        }
    }, [open, existingPodium])

    const getOrgDisplay = (org: Organization) => {
        return org.shortName || org.name
    }

    const getGenderLabel = (g: string) => {
        switch (g) {
            case "MALE": return "Masculino"
            case "FEMALE": return "Femenino"
            case "MIXED": return "Mixto"
            default: return g
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation - only check if medals are selected
        if (!goldOrgId || !silverOrgId || !bronzeOrgId) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes seleccionar las 3 organizaciones del podio"
            })
            return
        }

        // Check athlete names
        if (!goldAthleteName.trim() || !silverAthleteName.trim() || !bronzeAthleteName.trim()) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Debes ingresar los nombres de los 3 atletas ganadores"
            })
            return
        }

        setIsSubmitting(true)

        try {
            const result = await registerPodium(
                sport.id,
                goldOrgId,
                silverOrgId,
                bronzeOrgId,
                goldAthleteName.trim(),
                silverAthleteName.trim(),
                bronzeAthleteName.trim(),
                gender,
                eventName
            )

            if (result.success) {
                toast({
                    title: "✅ Podio registrado",
                    description: `${getGenderLabel(gender)}: 🥇 ${goldAthleteName} | 🥈 ${silverAthleteName} | 🥉 ${bronzeAthleteName}`,
                    className: "bg-green-600 text-white border-none"
                })
                onOpenChange(false)
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudo registrar el podio"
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-2">
                        🏅 {existingPodium ? "Editar Podio" : "Registrar Podio"}
                    </DialogTitle>
                    <DialogDescription>
                        {sport.name} {eventName && `- ${eventName}`}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Gender Selector */}
                    <div className="space-y-3 p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border-2 border-purple-400">
                        <Label className="text-base font-bold">Categoría / Género</Label>
                        <RadioGroup value={gender} onValueChange={(value) => setGender(value as "MALE" | "FEMALE" | "MIXED")} disabled={isSubmitting}>
                            <div className="flex items-center space-x-2 p-2 rounded hover:bg-white/50 cursor-pointer">
                                <RadioGroupItem value="MALE" id="male" />
                                <Label htmlFor="male" className="cursor-pointer flex-1 flex items-center gap-2">
                                    <span className="text-2xl">🚹</span>
                                    <strong>Masculino</strong>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2 p-2 rounded hover:bg-white/50 cursor-pointer">
                                <RadioGroupItem value="FEMALE" id="female" />
                                <Label htmlFor="female" className="cursor-pointer flex-1 flex items-center gap-2">
                                    <span className="text-2xl">🚺</span>
                                    <strong>Femenino</strong>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2 p-2 rounded hover:bg-white/50 cursor-pointer">
                                <RadioGroupItem value="MIXED" id="mixed" />
                                <Label htmlFor="mixed" className="cursor-pointer flex-1 flex items-center gap-2">
                                    <span className="text-2xl">⚧</span>
                                    <strong>Mixto</strong>
                                    <span className="text-xs text-muted-foreground">(sin distinción de género)</span>
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {/* Gold Medal */}
                    <div className="space-y-3 p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border-2 border-yellow-400">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-3xl">🥇</span>
                            <Label className="text-lg font-bold">Primer Puesto (100 pts)</Label>
                        </div>
                        <div className="space-y-2">
                            <Label>Organización</Label>
                            <Select value={goldOrgId} onValueChange={setGoldOrgId} disabled={isSubmitting}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar facultad/carrera..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {organizations.map(org => (
                                        <SelectItem key={org.id} value={org.id}>
                                            {getOrgDisplay(org)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Nombre del Atleta</Label>
                            <Input
                                placeholder="Ej: Juan Pérez"
                                value={goldAthleteName}
                                onChange={(e) => setGoldAthleteName(e.target.value)}
                                disabled={isSubmitting}
                                required
                            />
                        </div>
                    </div>

                    {/* Silver Medal */}
                    <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-950/20 rounded-lg border-2 border-gray-400">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-3xl">🥈</span>
                            <Label className="text-lg font-bold">Segundo Puesto (75 pts)</Label>
                        </div>
                        <div className="space-y-2">
                            <Label>Organización</Label>
                            <Select value={silverOrgId} onValueChange={setSilverOrgId} disabled={isSubmitting}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar facultad/carrera..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {organizations.map(org => (
                                        <SelectItem key={org.id} value={org.id}>
                                            {getOrgDisplay(org)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Nombre del Atleta</Label>
                            <Input
                                placeholder="Ej: María González"
                                value={silverAthleteName}
                                onChange={(e) => setSilverAthleteName(e.target.value)}
                                disabled={isSubmitting}
                                required
                            />
                        </div>
                    </div>

                    {/* Bronze Medal */}
                    <div className="space-y-3 p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border-2 border-orange-600">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-3xl">🥉</span>
                            <Label className="text-lg font-bold">Tercer Puesto (50 pts)</Label>
                        </div>
                        <div className="space-y-2">
                            <Label>Organización</Label>
                            <Select value={bronzeOrgId} onValueChange={setBronzeOrgId} disabled={isSubmitting}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar facultad/carrera..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {organizations.map(org => (
                                        <SelectItem key={org.id} value={org.id}>
                                            {getOrgDisplay(org)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Nombre del Atleta</Label>
                            <Input
                                placeholder="Ej: Carlos Rodríguez"
                                value={bronzeAthleteName}
                                onChange={(e) => setBronzeAthleteName(e.target.value)}
                                disabled={isSubmitting}
                                required
                            />
                        </div>
                    </div>

                    {/* Dead Heat Info */}
                    <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                            <strong>Nota:</strong> Puedes registrar por separado los podios Masculino, Femenino y Mixto.
                            La <strong>Regla Punto Muerto</strong> se aplica por categoría: si una facultad gana Oro y Plata en la misma categoría, solo suma el oro.
                        </p>
                    </div>

                    {/* Buttons */}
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
                                "Guardar Podio"
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
