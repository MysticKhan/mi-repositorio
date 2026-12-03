"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { toggleGeneralPodium } from "@/app/actions/toggle-podium"
import { useToast } from "@/hooks/use-toast"

interface PodiumToggleProps {
    initialValue: boolean
}

export function PodiumToggle({ initialValue }: PodiumToggleProps) {
    const [enabled, setEnabled] = useState(initialValue)
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()

    const handleToggle = async (checked: boolean) => {
        setIsLoading(true)

        const result = await toggleGeneralPodium(checked)

        if (result.success) {
            setEnabled(checked)
            toast({
                title: checked ? "✅ Podio activado" : "Podio desactivado",
                description: checked
                    ? "El podio general ahora se muestra en el Home"
                    : "El podio general fue ocultado del Home",
                className: checked ? "bg-green-600 text-white border-none" : undefined
            })
        } else {
            toast({
                variant: "destructive",
                title: "Error",
                description: result.error || "No se pudo actualizar la configuración"
            })
        }

        setIsLoading(false)
    }

    return (
        <Switch
            checked={enabled}
            onCheckedChange={handleToggle}
            disabled={isLoading}
        />
    )
}
