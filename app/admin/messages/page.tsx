import { getFanMessages, toggleFanMessage, deleteFanMessage } from "@/app/actions/fan-messages"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Trash2, Power, PowerOff, MessageSquare } from "lucide-react"
import { CreateFanMessageDialog } from "@/components/admin/create-fan-message-dialog"
import { EditFanMessageButton } from "@/components/admin/edit-fan-message-button"
import { Badge } from "@/components/ui/badge"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function FanMessagesPage() {
    const session = await auth()

    // Protección RBAC: Los Organizadores no pueden ver esta página
    if ((session?.user?.role as string) === "ORGANIZER") {
        redirect("/admin/dashboard")
    }

    const messages = await getFanMessages()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Mensajes de la Hinchada</h1>
                    <p className="text-muted-foreground">
                        Gestiona los mensajes que aparecen en la cinta de noticias.
                    </p>
                </div>
                <CreateFanMessageDialog />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Historial de Mensajes</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Autor</TableHead>
                                <TableHead>Mensaje</TableHead>
                                <TableHead>Monto</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(!messages || messages.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No hay mensajes registrados.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                messages.map((msg) => (
                                    <TableRow key={msg.id}>
                                        <TableCell className="font-medium">
                                            {msg.author}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <MessageSquare className="h-3 w-3 text-muted-foreground" />
                                                <span className="italic">"{msg.text}"</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {msg.amount ? `₲ ${Number(msg.amount).toLocaleString('es-PY')}` : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={msg.active ? "default" : "secondary"}>
                                                {msg.active ? "Visible" : "Oculto"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <EditFanMessageButton
                                                    message={{
                                                        id: msg.id,
                                                        author: msg.author,
                                                        text: msg.text,
                                                        amount: msg.amount ? Number(msg.amount) : null
                                                    }}
                                                />
                                                <form action={async () => {
                                                    "use server"
                                                    await toggleFanMessage(msg.id, !msg.active)
                                                }}>
                                                    <Button size="icon" variant="ghost" title={msg.active ? "Ocultar" : "Mostrar"}>
                                                        {msg.active ? <Power className="h-4 w-4 text-green-600" /> : <PowerOff className="h-4 w-4 text-gray-400" />}
                                                    </Button>
                                                </form>
                                                <form action={async () => {
                                                    "use server"
                                                    await deleteFanMessage(msg.id)
                                                }}>
                                                    <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive/90">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </form>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
