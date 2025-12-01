"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
    email: z.string().email({
        message: "Por favor ingresa un email válido.",
    }),
    password: z.string().min(1, {
        message: "La contraseña es requerida.",
    }),
})

export function LoginForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const registered = searchParams.get("registered") === "true"
    const callbackUrl = searchParams.get("callbackUrl") || "/"

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true)
        setError(null)

        try {
            console.log("[Login Debug] Attempting login with:", values.email)
            const result = await signIn("credentials", {
                email: values.email,
                password: values.password,
                redirect: false,
            })

            console.log("[Login Debug] SignIn Result:", result)

            if (result?.error) {
                console.log("[Login Debug] Login error:", result.error)
                setError("Credenciales inválidas. Por favor verifica tu email y contraseña.")
            } else {
                console.log("[Login Debug] Login success, redirecting to:", callbackUrl)
                // Force hard reload to ensure cookies are sent and middleware re-evaluates
                window.location.href = callbackUrl
            }
        } catch (error) {
            console.error("[Login Debug] Unexpected error:", error)
            setError("Ocurrió un error inesperado. Inténtalo de nuevo.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="w-full max-w-md mx-auto shadow-lg border-unc-orange/20">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold text-center text-unc-fire">Iniciar Sesión</CardTitle>
                <CardDescription className="text-center">
                    Ingresa tus credenciales para acceder al Panel de Administración
                </CardDescription>
            </CardHeader>
            <CardContent>
                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-md text-sm text-center">
                        {error}
                    </div>
                )}

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="admin@copaunc.edu.py" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Contraseña</FormLabel>
                                    <FormControl>
                                        <Input type="password" placeholder="••••••••" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full bg-unc-fire hover:bg-unc-orange text-white transition-colors"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Iniciando...
                                </>
                            ) : (
                                "Ingresar al Panel"
                            )}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
