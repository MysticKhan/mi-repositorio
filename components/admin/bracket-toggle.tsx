"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { toggleBracketVisibility } from "@/app/actions/settings"
import { useRouter } from "next/navigation"

interface BracketToggleProps {
    initialValue: boolean
}

export function BracketToggle({ initialValue }: BracketToggleProps) {
    const [enabled, setEnabled] = useState(initialValue)
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    const handleToggle = async (checked: boolean) => {
        setIsLoading(true)
        setEnabled(checked)

        const result = await toggleBracketVisibility(checked)

        if (result.success) {
            toast({
                title: checked ? "✅ Llaves Activadas" : "Llaves Desactivadas",
                description: checked
                    ? "Las llaves del torneo ahora son visibles"
                    : "Las llaves del torneo están ocultas",
                className: checked ? "bg-green-600 text-white border-none" : ""
            })
            router.refresh()
        } else {
            setEnabled(!checked) // Revert on error
            toast({
                variant: "destructive",
                title: "Error",
                description: result.error || "No se pudo actualizar"
            })
        }

        setIsLoading(false)
    }

    return (
        <Switch
            id="bracket-toggle"
            checked={enabled}
            onCheckedChange={handleToggle}
            disabled={isLoading}
        />
    )
}
