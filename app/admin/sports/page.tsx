import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getSports, deleteSport } from "@/app/actions/sports"
import { AddSportForm } from "@/components/admin/add-sport-form"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export default async function SportsPage() {
    const session = await auth()

    // Protección RBAC: Los Organizadores no pueden ver esta página
    if ((session?.user?.role as string) === "ORGANIZER") {
        redirect("/admin/dashboard")
    }

    const { data: sports } = await getSports()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Deportes</h1>
                    <p className="text-muted-foreground">
                        Gestiona los deportes y disciplinas de la competencia.
                    </p>
                </div>
                <AddSportForm />
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Tipo de Competencia</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sports?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                    No hay deportes registrados.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sports?.map((sport) => (
                                <TableRow key={sport.id}>
                                    <TableCell className="font-medium">{sport.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={sport.type === "TEAM_MATCH" ? "default" : "secondary"}>
                                            {sport.type === "TEAM_MATCH" ? "Equipos (Partidos)" : "Individual (Podio)"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <form
                                            action={async () => {
                                                "use server"
                                                await deleteSport(sport.id)
                                            }}
                                        >
                                            <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-100">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </form>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
