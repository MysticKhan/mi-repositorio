"use client"

import { useState, useEffect } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function EmergencyModeToggle() {
    const [enabled, setEnabled] = useState(false)
    const { toast } = useToast()

    useEffect(() => {
        const isEnabled = localStorage.getItem("emergencyMode") === "true"
        setEnabled(isEnabled)
    }, [])

    const handleToggle = (checked: boolean) => {
        setEnabled(checked)
        localStorage.setItem("emergencyMode", String(checked))

        if (checked) {
            toast({
                title: "MODO EMERGENCIA ACTIVADO",
                description: "Se han habilitado funciones de edición forzada. Úsalo con precaución.",
                className: "bg-red-600 text-white border-none"
            })
            document.body.classList.add("emergency-mode")
        } else {
            toast({
                title: "Modo Emergencia Desactivado",
                description: "El sistema vuelve a operar con protecciones estándar."
            })
            document.body.classList.remove("emergency-mode")
        }
    }

    return (
        <div className="flex items-center space-x-2 bg-red-50 border border-red-200 p-3 rounded-lg">
            <AlertTriangle className={`h-5 w-5 ${enabled ? "text-red-600 animate-pulse" : "text-gray-400"}`} />
            <div className="flex-1">
                <Label htmlFor="emergency-mode" className="font-bold text-red-900 cursor-pointer">
                    Modo Edición / Emergencia
                </Label>
                <p className="text-xs text-red-700">
                    Habilita edición manual de partidos cerrados.
                </p>
            </div>
            <Switch
                id="emergency-mode"
                checked={enabled}
                onCheckedChange={handleToggle}
                className="data-[state=checked]:bg-red-600"
            />
        </div>
    )
}
