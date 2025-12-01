"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { updateSponsor } from "@/app/actions/sponsors"
import { useToast } from "@/components/ui/use-toast"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    logoUrl: z.string().url("Debe ser una URL válida"),
    linkUrl: z.string().url("Debe ser una URL válida").optional().or(z.literal("")),
    placement: z.enum(["TOP", "FOOTER", "POPUP"]),
})

interface EditSponsorDialogProps {
    sponsor: {
        id: string
        name: string
        logoUrl: string
        linkUrl: string | null
        placement: string
    }
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

export function EditSponsorDialog({ sponsor, open, onOpenChange, onSuccess }: EditSponsorDialogProps) {
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        values: {
            name: sponsor.name,
            logoUrl: sponsor.logoUrl,
            linkUrl: sponsor.linkUrl || "",
            placement: sponsor.placement as "TOP" | "FOOTER" | "POPUP",
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true)
        try {
            const result = await updateSponsor(sponsor.id, values)

            if (result.success) {
                toast({
                    title: "Patrocinador actualizado",
                    description: "El patrocinador se ha actualizado correctamente.",
                })
                onOpenChange(false)
                onSuccess()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudo actualizar el patrocinador.",
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error inesperado.",
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Editar Patrocinador</DialogTitle>
                    <DialogDescription>
                        Modifica los datos del patrocinador.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ej: Coca-Cola" {...field} />
                                    </FormControl>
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
                                        <Input placeholder="https://ejemplo.com/logo.png" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        URL completa de la imagen del logo
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="linkUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL del Sitio (Opcional)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="https://ejemplo.com" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        Enlace al que redirige al hacer clic
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="placement"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ubicación</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        value={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona una ubicación" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="TOP">Superior (Banner)</SelectItem>
                                            <SelectItem value="FOOTER">Pie de Página</SelectItem>
                                            <SelectItem value="POPUP">Popup</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex gap-2 justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isLoading}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Guardando...
                                    </>
                                ) : (
                                    "Guardar Cambios"
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
