"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { OrganizationType } from "@prisma/client"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { createOrganization, type CreateOrganizationInput } from "@/app/actions/organizations"
import { Plus, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

const formSchema = z.object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
    shortName: z.string().optional(),
    logoUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
    type: z.nativeEnum(OrganizationType),
})

const organizationTypeLabels: Record<OrganizationType, string> = {
    FACULTY: "Facultad",
    CAREER: "Carrera",
    BRANCH: "Filial",
}

export function AddOrganizationForm() {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const form = useForm<CreateOrganizationInput>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            shortName: "",
            logoUrl: "",
            type: OrganizationType.FACULTY,
        },
    })

    async function onSubmit(values: CreateOrganizationInput) {
        setIsSubmitting(true)
        setError(null)

        try {
            const result = await createOrganization(values)

            if (result.success) {
                form.reset()
                setOpen(false)
                router.refresh()
            } else {
                setError(result.error || "Error desconocido")
            }
        } catch (err) {
            setError("Ocurrió un error inesperado")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-unc-fire hover:bg-unc-orange">
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar Nueva Organización
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
                <DialogHeader>
                    <DialogTitle>Crear Nueva Organización</DialogTitle>
                    <DialogDescription>
                        Agrega una nueva entidad competidora a la Copa UNC. Los campos marcados con * son obligatorios.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
                                {error}
                            </div>
                        )}

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre *</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: Facultad de Ciencias Exactas y Tecnología" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="shortName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre Corto</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: FACET" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        Opcional. Abreviatura o nombre corto para mostrar en tablas.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Organización *</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona el tipo" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {Object.entries(organizationTypeLabels).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormDescription>
                                        Facultad (Ej: FACET), Carrera (Ej: Informática), o Filial (Ej: Horqueta)
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="logoUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL del Logo</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="url"
                                            placeholder="https://ejemplo.com/logo.png"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        Opcional. URL pública de la imagen del logo.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="mt-6">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-unc-fire hover:bg-unc-orange"
                            >
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isSubmitting ? "Guardando..." : "Guardar Organización"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
