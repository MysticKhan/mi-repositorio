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
import { AddSponsorForm } from "@/components/admin/add-sponsor-form"
import { useRouter } from "next/navigation"

export function CreateSponsorDialog() {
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
                    Nuevo Sponsor
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Agregar Sponsor</DialogTitle>
                    <DialogDescription>
                        Añade un nuevo patrocinador al sitio.
                    </DialogDescription>
                </DialogHeader>
                <AddSponsorForm onSuccess={handleSuccess} />
            </DialogContent>
        </Dialog>
    )
}
