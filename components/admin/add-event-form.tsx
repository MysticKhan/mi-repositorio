"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2, Plus, CalendarIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { es } from "date-fns/locale"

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
import { createFixtureEvent } from "@/app/actions/fixtures"
import { useToast } from "@/hooks/use-toast"
import { Sport, Organization } from "@prisma/client"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

// Local type definition until Prisma types reload
enum MatchStage {
    GROUP_STAGE = "GROUP_STAGE",
    REPECHAJE = "REPECHAJE",
    SEMI_FINAL = "SEMI_FINAL",
    THIRD_PLACE = "THIRD_PLACE",
    FINAL = "FINAL"
}

const formSchema = z.object({
    sportId: z.string().min(1, "Debes seleccionar un deporte"),
    date: z.date(),
    time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
    location: z.string().min(3, "La ubicación es requerida"),
    groupName: z.string().optional(),
    stage: z.enum(["GROUP_STAGE", "REPECHAJE", "SEMI_FINAL", "THIRD_PLACE", "FINAL"]).default("GROUP_STAGE"),
    homeTeamId: z.string().optional(),
    visitorTeamId: z.string().optional(),
    winnerGoesToMatchId: z.string().optional(),
    winnerGoesToSlot: z.enum(["HOME", "VISITOR"]).optional()
})

type FormValues = z.infer<typeof formSchema>

interface AddEventFormProps {
    sports: Sport[]
    organizations: Organization[]
    matches: any[] // Using any for simplicity as Match type might need full relation types
}

export function AddEventForm({ sports, organizations, matches }: AddEventFormProps) {
    const [open, setOpen] = useState(false)
    const router = useRouter()
    const { toast } = useToast()

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            location: "",
            time: "14:00",
            groupName: "",
            stage: "GROUP_STAGE",
        },
    })

    const selectedSportId = form.watch("sportId")
    const selectedStage = form.watch("stage")

    // Filter potential target matches (must be same sport and later stage)
    // Simple logic: just show all future matches of same sport for now
    const targetMatches = matches?.filter(m =>
        m.sportId === selectedSportId &&
        m.id !== "new" // placeholder
    ) || []

    async function onSubmit(values: FormValues) {
        try {
            // Combine date and time
            const [hours, minutes] = values.time.split(":").map(Number)
            const dateTime = new Date(values.date)
            dateTime.setHours(hours)
            dateTime.setMinutes(minutes)

            const participantIds = []
            if (values.homeTeamId) participantIds.push(values.homeTeamId)
            if (values.visitorTeamId) participantIds.push(values.visitorTeamId)

            const result = await createFixtureEvent({
                sportId: values.sportId,
                date: dateTime,
                location: values.location,
                groupName: values.groupName,
                stage: values.stage,
                participantIds: participantIds,
                winnerGoesToMatchId: values.winnerGoesToMatchId,
                winnerGoesToSlot: values.winnerGoesToSlot
            })

            if (result.success) {
                toast({
                    title: "Evento creado",
                    description: "El evento se ha agregado correctamente al fixture.",
                })
                setOpen(false)
                form.reset()
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error,
                })
            }
        } catch (error) {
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
                    Agregar Evento
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Agregar Nuevo Evento</DialogTitle>
                    <DialogDescription>
                        Programa un nuevo encuentro deportivo.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                        <FormField
                            control={form.control}
                            name="sportId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Deporte</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona un deporte" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {sports
                                                .filter(sport => sport.type !== 'INDIVIDUAL_EVENT')
                                                .map((sport) => (
                                                    <SelectItem key={sport.id} value={sport.id}>
                                                        {sport.name}
                                                    </SelectItem>
                                                ))
                                            }
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="stage"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fase</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Fase" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {(["GROUP_STAGE", "REPECHAJE", "SEMI_FINAL", "THIRD_PLACE", "FINAL"] as const).map((stage) => (
                                                    <SelectItem key={stage} value={stage}>
                                                        {stage}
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
                                name="groupName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Grupo (Opcional)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ej: Grupo A" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Fecha</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "PPP", { locale: es })
                                                        ) : (
                                                            <span>Seleccionar fecha</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    disabled={(date) =>
                                                        date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="time"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Hora (HH:MM)</FormLabel>
                                        <FormControl>
                                            <Input type="time" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ubicación</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: Polideportivo Municipal" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="homeTeamId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Equipo Local</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar" />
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
                                name="visitorTeamId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Equipo Visitante</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar" />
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
                        </div>

                        {/* Advanced Connection Logic */}
                        {(selectedStage === "REPECHAJE" || selectedStage === "SEMI_FINAL") && (
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <h4 className="text-sm font-semibold mb-3 text-slate-700">Conexión de Fases (Opcional)</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="winnerGoesToMatchId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">El Ganador avanza a (Partido)</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-8 text-xs">
                                                            <SelectValue placeholder="Seleccionar partido destino" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {targetMatches.map((m) => (
                                                            <SelectItem key={m.id} value={m.id}>
                                                                {m.stage} - {format(new Date(m.date), "dd/MM")}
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
                                        name="winnerGoesToSlot"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">En la posición de</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-8 text-xs">
                                                            <SelectValue placeholder="Local / Visitante" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="HOME">Local</SelectItem>
                                                        <SelectItem value="VISITOR">Visitante</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full bg-unc-fire hover:bg-unc-orange text-white"
                            disabled={form.formState.isSubmitting}
                        >
                            {form.formState.isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar Evento"
                            )}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
