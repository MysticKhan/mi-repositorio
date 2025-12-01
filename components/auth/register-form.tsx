"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { registerUser } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Loader2 } from "lucide-react"

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <Button
            type="submit"
            className="w-full bg-unc-fire hover:bg-unc-orange text-white transition-colors"
            disabled={pending}
        >
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando cuenta...
                </>
            ) : (
                "Registrarse"
            )}
        </Button>
    )
}

const initialState = {
    error: "" as string,
    fieldErrors: {} as Record<string, string[]>,
}

export function RegisterForm() {
    const [state, formAction] = useActionState(registerUser, initialState)

    return (
        <Card className="w-full max-w-md mx-auto shadow-lg border-unc-orange/20">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold text-center text-unc-fire">Crear Cuenta</CardTitle>
                <CardDescription className="text-center">
                    Únete a la comunidad de Copa UNC
                </CardDescription>
            </CardHeader>
            <CardContent>
                {state?.error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-md text-sm text-center">
                        {state.error}
                    </div>
                )}

                <form action={formAction} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre Completo</Label>
                        <Input id="name" name="name" placeholder="Juan Pérez" required />
                        {state?.fieldErrors?.name && (
                            <p className="text-sm text-red-500">{state.fieldErrors.name[0]}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" placeholder="tu@email.com" required />
                        {state?.fieldErrors?.email && (
                            <p className="text-sm text-red-500">{state.fieldErrors.email[0]}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Contraseña</Label>
                        <Input id="password" name="password" type="password" placeholder="Mínimo 6 caracteres" required />
                        {state?.fieldErrors?.password && (
                            <p className="text-sm text-red-500">{state.fieldErrors.password[0]}</p>
                        )}
                    </div>

                    <SubmitButton />
                </form>
            </CardContent>
            <CardFooter className="flex justify-center">
                <p className="text-sm text-muted-foreground">
                    ¿Ya tienes una cuenta?{" "}
                    <Link href="/auth/login" className="text-unc-fire hover:underline font-medium">
                        Inicia sesión aquí
                    </Link>
                </p>
            </CardFooter>
        </Card>
    )
}
