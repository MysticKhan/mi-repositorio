"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"
import { EditSponsorDialog } from "./edit-sponsor-dialog"

interface EditSponsorButtonProps {
    sponsor: {
        id: string
        name: string
        logoUrl: string
        linkUrl: string | null
        placement: string
    }
}

export function EditSponsorButton({ sponsor }: EditSponsorButtonProps) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Button
                size="icon"
                variant="ghost"
                onClick={() => setOpen(true)}
                title="Editar"
            >
                <Pencil className="h-4 w-4" />
            </Button>
            <EditSponsorDialog
                sponsor={sponsor}
                open={open}
                onOpenChange={setOpen}
                onSuccess={() => {
                    // Reload the page to show updated data
                    window.location.reload()
                }}
            />
        </>
    )
}
