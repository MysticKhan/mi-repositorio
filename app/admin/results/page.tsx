import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getRecentResults, deleteResult } from "@/app/actions/results"
import { getFixtureEvents } from "@/app/actions/fixtures"
import { getOrganizations } from "@/app/actions/organizations"
import { AddResultForm } from "@/components/admin/add-result-form"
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
import { Trash2, Trophy, Medal } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

export default async function ResultsPage() {
    const session = await auth()

    const userRole = session?.user?.role as string
    if (!session || (userRole !== "SUPER_ADMIN" && userRole !== "ADMIN")) {
        redirect("/admin/dashboard")
    }

    const { data: results } = await getRecentResults()
    const { data: matches } = await getFixtureEvents()
    const { data: organizations } = await getOrganizations()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Resultados</h1>
                    <p className="text-muted-foreground">
                        Registra los resultados de partidos y eventos individuales.
                    </p>
                </div>
                <AddResultForm
                    events={matches || []}
                    organizations={organizations || []}
                />
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Evento</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Resultado / Podio</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results?.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No hay resultados registrados.
                                </TableCell>
                            </TableRow>
                        ) : (
                            results?.map((result) => (
                                <TableRow key={result.id}>
                                    <TableCell>
                                        {format(new Date(result.createdAt), "dd MMM HH:mm", { locale: es })}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {result.type === "MATCH" ? (
                                            <>
                                                {result.homeTeam?.shortName} vs {result.visitorTeam?.shortName}
                                                <Badge variant="outline" className="ml-2">
                                                    {result.sport.name}
                                                </Badge>
                                            </>
                                        ) : (
                                            <>
                                                {result.match?.groupName || "Evento Individual"}
                                                <Badge variant="outline" className="ml-2">
                                                    {result.match?.sport.name}
                                                </Badge>
                                            </>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {result.type === "MATCH" ? (
                                            <Badge variant="default">Partido</Badge>
                                        ) : (
                                            <Badge variant="secondary">Individual</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {result.type === "MATCH" ? (
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-lg">{result.homeScore}</span>
                                                <span className="text-muted-foreground">-</span>
                                                <span className="font-bold text-lg">{result.visitorScore}</span>
                                                {result.isWalkover && (
                                                    <Badge variant="destructive" className="ml-2 text-[10px]">W.O.</Badge>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Trophy className="h-4 w-4 text-unc-yellow" />
                                                <span className="font-bold">#{result.position}</span>
                                                <span>{result.athleteName}</span>
                                                <Badge variant="outline" className="ml-2">
                                                    {result.organization?.shortName}
                                                </Badge>
                                                <span className="text-sm text-muted-foreground ml-2">
                                                    (+{result.pointsAwarded} pts)
                                                </span>
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <form
                                            action={async () => {
                                                "use server"
                                                await deleteResult(result.id, result.type)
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
