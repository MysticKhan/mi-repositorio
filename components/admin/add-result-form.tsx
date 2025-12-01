"use client"

import { useState, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2, Plus, Trophy } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { createMatchResult, createIndividualResult } from "@/app/actions/results"
import { useToast } from "@/hooks/use-toast"
import { Match, Sport, Organization } from "@prisma/client"

// Combined types for props
// Since server actions serialize dates to strings, we need to reflect that in the type
type MatchWithRelations = Omit<Match, 'date' | 'createdAt' | 'updatedAt'> & {
    date: string
    createdAt: string
    updatedAt: string
    sport: Omit<Sport, 'createdAt' | 'updatedAt'> & {
        createdAt: string
        updatedAt: string
    }
    homeTeam: (Omit<Organization, 'createdAt' | 'updatedAt'> & {
        createdAt: string
        updatedAt: string
    }) | null
    visitorTeam: (Omit<Organization, 'createdAt' | 'updatedAt'> & {
        createdAt: string
        updatedAt: string
    }) | null
}

interface AddResultFormProps {
    events: MatchWithRelations[]
    organizations: Organization[]
}

// Validation schemas
const matchSchema = z.object({
    type: z.literal("MATCH"),
    matchId: z.string().min(1, "Selecciona un partido"),
    localScore: z.coerce.number().min(0),
    visitorScore: z.coerce.number().min(0),
    isWalkover: z.boolean().default(false),
})

const individualSchema = z.object({
    type: z.literal("INDIVIDUAL"),
    matchId: z.string().min(1, "Selecciona un evento"),
    organizationId: z.string().min(1, "Selecciona una organización"),
    athleteName: z.string().min(3, "Nombre requerido"),
    position: z.coerce.number().min(1),
    points: z.coerce.number().min(0),
})

const formSchema = z.discriminatedUnion("type", [matchSchema, individualSchema])

// Unified type for form values to handle both cases in useForm
type FormValues = {
    type: "MATCH" | "INDIVIDUAL"
    matchId: string
    // Match fields
    localScore?: number
    visitorScore?: number
    isWalkover?: boolean
    // Individual fields
    organizationId?: string
    athleteName?: string
    position?: number
    points?: number
}

export function AddResultForm({ events, organizations }: AddResultFormProps) {
    const [open, setOpen] = useState(false)
    const [selectedMatchId, setSelectedMatchId] = useState<string>("")
    const router = useRouter()
    const { toast } = useToast()

    const selectedMatch = useMemo(() =>
        events.find(e => e.id === selectedMatchId),
        [events, selectedMatchId]
    )

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            type: "MATCH",
            matchId: "",
            localScore: 0,
            visitorScore: 0,
            isWalkover: false,
            organizationId: "",
            athleteName: "",
            position: 1,
            points: 0,
        },
    })

    // Update form type when event changes
    const handleMatchChange = (matchId: string) => {
        setSelectedMatchId(matchId)
        const match = events.find(e => e.id === matchId)
        if (match) {
            const type = match.sport.type === "TEAM_MATCH" ? "MATCH" : "INDIVIDUAL"
            form.setValue("type", type)
            form.setValue("matchId", matchId)
        }
    }

    async function onSubmit(values: z.infer<typeof formSchema>) {
        console.log("Form submitted with values:", values)
        try {
            let result
            if (values.type === "MATCH") {
                console.log("Calling createMatchResult...")
                result = await createMatchResult({
                    matchId: values.matchId,
                    localScore: values.localScore!,
                    visitorScore: values.visitorScore!,
                    isWalkover: values.isWalkover,
                })
            } else {
                console.log("Calling createIndividualResult...")
                result = await createIndividualResult({
                    matchId: values.matchId,
                    organizationId: values.organizationId!,
                    athleteName: values.athleteName!,
                    position: values.position!,
                    points: values.points!,
                })
            }

            console.log("Server response:", result)

            if (result.success) {
                toast({
                    title: "Resultado registrado",
                    description: "Los puntos han sido actualizados correctamente.",
                })
                setOpen(false)
                form.reset()
                setSelectedMatchId("")
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error,
                })
            }
        } catch (error) {
            console.error("Form submission error:", error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error inesperado.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-unc-fire hover:bg-unc-orange text-white">
                    <Plus className="mr-2 h-4 w-4" />
                    Registrar Resultado
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Registrar Resultado</DialogTitle>
                    <DialogDescription>
                        Ingresa los resultados para actualizar la tabla de posiciones.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="matchId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Evento / Partido</FormLabel>
                                    <Select
                                        onValueChange={handleMatchChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona un evento" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {events.map((match) => (
                                                <SelectItem key={match.id} value={match.id}>
                                                    {match.sport.name} - {match.groupName || match.stage}
                                                    {match.homeTeam && match.visitorTeam ? ` (${match.homeTeam.shortName} vs ${match.visitorTeam.shortName})` : ""}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {selectedMatch?.sport.type === "TEAM_MATCH" && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <FormLabel className="text-center block">
                                            {selectedMatch.homeTeam?.shortName || "Local"}
                                        </FormLabel>
                                        <FormField
                                            control={form.control}
                                            name="localScore"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input type="number" className="text-center text-lg" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <FormLabel className="text-center block">
                                            {selectedMatch.visitorTeam?.shortName || "Visitante"}
                                        </FormLabel>
                                        <FormField
                                            control={form.control}
                                            name="visitorScore"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input type="number" className="text-center text-lg" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                                <FormField
                                    control={form.control}
                                    name="isWalkover"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                                            <FormControl>
                                                <Checkbox
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                />
                                            </FormControl>
                                            <div className="space-y-1 leading-none">
                                                <FormLabel>
                                                    Walkover (W.O.)
                                                </FormLabel>
                                                <p className="text-sm text-muted-foreground">
                                                    Marcar si el partido se ganó por ausencia del rival.
                                                </p>
                                            </div>
                                        </FormItem>
                                    )}
                                />
                            </>
                        )}

                        {selectedMatch?.sport.type === "INDIVIDUAL_EVENT" && (
                            <>
                                <FormField
                                    control={form.control}
                                    name="organizationId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Organización</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona organización" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {organizations.map((org) => (
                                                        <SelectItem key={org.id} value={org.id}>
                                                            {org.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="athleteName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nombre del Atleta</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Juan Pérez" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="position"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Posición</FormLabel>
                                                <FormControl>
                                                    <Input type="number" min="1" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="points"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Puntos</FormLabel>
                                                <FormControl>
                                                    <Input type="number" min="0" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </>
                        )}

                        <Button
                            type="submit"
                            className="w-full bg-unc-fire hover:bg-unc-orange text-white"
                            disabled={form.formState.isSubmitting || !selectedMatchId}
                        >
                            {form.formState.isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar Resultado"
                            )}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
