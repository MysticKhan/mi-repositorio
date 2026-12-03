"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Wrench } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { fixThirdPlaceConnections } from "@/app/actions/fix-third-place"
import { useRouter } from "next/navigation"

export function FixThirdPlaceButton() {
    const [isLoading, setIsLoading] = useState(false)
    const { toast } = useToast()
    const router = useRouter()

    const handleFix = async () => {
        setIsLoading(true)

        try {
            const result = await fixThirdPlaceConnections()

            if (result.success) {
                toast({
                    title: "✅ Conexiones Corregidas",
                    description: result.message,
                    className: "bg-green-600 text-white border-none"
                })
                router.refresh()
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: result.error || "No se pudieron corregir las conexiones"
                })
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error al corregir las conexiones"
            })
        }

        setIsLoading(false)
    }

    return (
        <Button
            onClick={handleFix}
            disabled={isLoading}
            className="gap-2"
            variant="outline"
        >
            <Wrench className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? "Corrigiendo..." : "Arreglar Tercer Puesto"}
        </Button>
    )
}
