"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { AddFanMessageForm } from "@/components/admin/add-fan-message-form"
import { useRouter } from "next/navigation"

export function CreateFanMessageDialog() {
    const [open, setOpen] = useState(false)
    const router = useRouter()

    const handleSuccess = () => {
        setOpen(false)
        router.refresh()
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Mensaje
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Agregar Mensaje</DialogTitle>
                    <DialogDescription>
                        Carga un mensaje manualmente tras recibir el pago.
                    </DialogDescription>
                </DialogHeader>
                <AddFanMessageForm onSuccess={handleSuccess} />
            </DialogContent>
        </Dialog>
    )
}
