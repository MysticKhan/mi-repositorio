import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getFixtureEvents, deleteFixtureEvent } from "@/app/actions/fixtures"
import { getSports } from "@/app/actions/sports"
import { getOrganizations } from "@/app/actions/organizations"
import { AddEventForm } from "@/components/admin/add-event-form"
import { FixtureFilters } from "@/components/admin/fixture-filters"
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
import { Trash2, MapPin, Calendar, Clock } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface SearchParams {
    sportId?: string
    stage?: string
    group?: string
}

export default async function FixturesPage({
    searchParams
}: {
    searchParams: Promise<SearchParams>
}) {
    const session = await auth()

    // Protección RBAC: Los Organizadores no pueden ver esta página
    if ((session?.user?.role as string) === "ORGANIZER") {
        redirect("/admin/dashboard")
    }

    // Await searchParams in Next.js 16+
    const params = await searchParams

    // Apply filters from URL search params
    const filters = {
        sportId: params.sportId,
        stage: params.stage,
        group: params.group
    }

    const { data: matches } = await getFixtureEvents(filters)
    const { data: sports } = await getSports()
    const { data: organizations } = await getOrganizations()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Fixture y Eventos</h1>
                    <p className="text-muted-foreground">
                        Programa los partidos y eventos de la competencia.
                    </p>
                </div>
                <AddEventForm
                    sports={sports || []}
                    organizations={organizations || []}
                    matches={matches || []}
                />
            </div>

            {/* Filters */}
            <FixtureFilters sports={sports || []} />

            {/* Info Badge */}
            {(params.sportId || params.stage || params.group) && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Mostrando {matches?.length || 0} eventos filtrados</span>
                </div>
            )}

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fecha y Hora</TableHead>
                            <TableHead>Deporte</TableHead>
                            <TableHead>Fase / Grupo</TableHead>
                            <TableHead>Encuentro</TableHead>
                            <TableHead>Ubicación</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {matches?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                    {(params.sportId || params.stage || params.group)
                                        ? "No se encontraron eventos con los filtros aplicados."
                                        : "No hay eventos programados."}
                                </TableCell>
                            </TableRow>
                        ) : (
                            matches?.map((match: any) => (
                                <TableRow key={match.id}>
                                    <TableCell>
                                        <div className="flex flex-col text-sm">
                                            <span className="flex items-center font-medium">
                                                <Calendar className="mr-1 h-3 w-3" />
                                                {format(new Date(match.date), "dd MMM", { locale: es })}
                                            </span>
                                            <span className="flex items-center text-muted-foreground">
                                                <Clock className="mr-1 h-3 w-3" />
                                                {format(new Date(match.date), "HH:mm")}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {match.sport.name}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-xs">{match.stage}</span>
                                            {match.groupName && (
                                                <span className="text-muted-foreground text-xs">{match.groupName}</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {match.homeTeam ? (
                                                <Badge variant="secondary">{match.homeTeam.shortName || match.homeTeam.name}</Badge>
                                            ) : <span className="text-muted-foreground text-xs">TBD</span>}
                                            <span className="text-xs text-muted-foreground">vs</span>
                                            {match.visitorTeam ? (
                                                <Badge variant="secondary">{match.visitorTeam.shortName || match.visitorTeam.name}</Badge>
                                            ) : <span className="text-muted-foreground text-xs">TBD</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center text-sm text-muted-foreground">
                                            <MapPin className="mr-1 h-3 w-3" />
                                            {match.location}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <form
                                            action={async () => {
                                                "use server"
                                                await deleteFixtureEvent(match.id)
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
