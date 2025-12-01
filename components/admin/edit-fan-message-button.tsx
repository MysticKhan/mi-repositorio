"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"
import { EditFanMessageDialog } from "./edit-fan-message-dialog"

interface EditFanMessageButtonProps {
    message: {
        id: number
        author: string
        text: string
        amount: number | null
    }
}

export function EditFanMessageButton({ message }: EditFanMessageButtonProps) {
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
            <EditFanMessageDialog
                message={message}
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
