import { getSponsors, toggleSponsor, deleteSponsor } from "@/app/actions/sponsors"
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
import { Trash2, Power, PowerOff, ExternalLink } from "lucide-react"
import { CreateSponsorDialog } from "@/components/admin/create-sponsor-dialog"
import { EditSponsorButton } from "@/components/admin/edit-sponsor-button"
import { Badge } from "@/components/ui/badge"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function SponsorsPage() {
    const session = await auth()

    // Protección RBAC: Los Organizadores no pueden ver esta página
    if ((session?.user?.role as string) === "ORGANIZER") {
        redirect("/admin/dashboard")
    }

    const sponsors = await getSponsors()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Sponsors</h1>
                    <p className="text-muted-foreground">
                        Gestiona los patrocinadores y su publicidad.
                    </p>
                </div>
                <CreateSponsorDialog />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Listado de Sponsors</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Logo</TableHead>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Ubicación</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(!sponsors || sponsors.length === 0) ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No hay sponsors registrados.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sponsors.map((sponsor) => (
                                    <TableRow key={sponsor.id}>
                                        <TableCell>
                                            <div className="relative h-10 w-20">
                                                <img
                                                    src={sponsor.logoUrl}
                                                    alt={sponsor.name}
                                                    className="object-contain h-full w-full"
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <span>{sponsor.name}</span>
                                                {sponsor.linkUrl && (
                                                    <a href={sponsor.linkUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 flex items-center hover:underline">
                                                        Ver enlace <ExternalLink className="ml-1 h-3 w-3" />
                                                    </a>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{sponsor.placement}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={sponsor.active ? "default" : "secondary"}>
                                                {sponsor.active ? "Activo" : "Inactivo"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <EditSponsorButton
                                                    sponsor={{
                                                        id: sponsor.id,
                                                        name: sponsor.name,
                                                        logoUrl: sponsor.logoUrl,
                                                        linkUrl: sponsor.linkUrl,
                                                        placement: sponsor.placement
                                                    }}
                                                />
                                                <form action={async () => {
                                                    "use server"
                                                    await toggleSponsor(sponsor.id, !sponsor.active)
                                                }}>
                                                    <Button size="icon" variant="ghost" title={sponsor.active ? "Desactivar" : "Activar"}>
                                                        {sponsor.active ? <Power className="h-4 w-4 text-green-600" /> : <PowerOff className="h-4 w-4 text-gray-400" />}
                                                    </Button>
                                                </form>
                                                <form action={async () => {
                                                    "use server"
                                                    await deleteSponsor(sponsor.id)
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
