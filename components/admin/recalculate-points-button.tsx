"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { updateGeneralTable } from "@/app/actions/general-table"
import { useRouter } from "next/navigation"

export function RecalculatePointsButton() {
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    const handleRecalculate = async () => {
        setIsLoading(true)

        try {
            const result = await updateGeneralTable()

            if (result.success) {
                toast({
                    title: "✅ Puntos Recalculados",
                    description: "La tabla general ha sido actualizada correctamente",
                    className: "bg-green-600 text-white border-none"
                })
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudieron recalcular los puntos"
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error al recalcular los puntos"
            })
        }

        setIsLoading(false)
    }

    return (
        <Button
            onClick={handleRecalculate}
            disabled={isLoading}
            className="gap-2"
            variant="outline"
        >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? "Recalculando..." : "Recalcular Puntos Generales"}
        </Button>
    )
}
