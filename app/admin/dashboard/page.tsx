import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Trophy, Calendar, Medal, PlusCircle } from "lucide-react"
import prisma from "@/lib/prisma"

export default async function AdminDashboard() {
    const [
        orgCount,
        sportCount,
        matchCount,
        individualResultCount
    ] = await Promise.all([
        prisma.organization.count(),
        prisma.sport.count(),
        prisma.match.count(),
        prisma.individualResult.count()
    ])

    // Count finished matches as results
    const finishedMatchCount = await prisma.match.count({
        where: { status: 'FINISHED' }
    })

    const totalResults = finishedMatchCount + individualResultCount

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Organizaciones</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{orgCount}</div>
                        <p className="text-xs text-muted-foreground">Facultades y Carreras</p>
                        <Link href="/admin/organizations" className="mt-4 block">
                            <Button size="sm" className="w-full" variant="outline">Gestionar</Button>
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Deportes</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sportCount}</div>
                        <p className="text-xs text-muted-foreground">Activos en competencia</p>
                        <Link href="/admin/sports" className="mt-4 block">
                            <Button size="sm" className="w-full" variant="outline">Gestionar</Button>
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Eventos</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{matchCount}</div>
                        <p className="text-xs text-muted-foreground">Partidos y Competencias</p>
                        <Link href="/admin/fixtures" className="mt-4 block">
                            <Button size="sm" className="w-full" variant="outline">Ver Fixture</Button>
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Resultados</CardTitle>
                        <Medal className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalResults}</div>
                        <p className="text-xs text-muted-foreground">Registros procesados</p>
                        <Link href="/admin/results" className="mt-4 block">
                            <Button size="sm" className="w-full" variant="outline">Cargar Resultados</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Acciones Rápidas</CardTitle>
                        <CardDescription>
                            Accesos directos para las tareas más comunes del administrador.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2">
                        <Link href="/admin/results">
                            <Button className="w-full h-24 flex flex-col items-center justify-center gap-2 bg-unc-fire hover:bg-unc-orange text-white text-lg">
                                <PlusCircle className="h-8 w-8" />
                                Cargar Resultado
                            </Button>
                        </Link>
                        <Link href="/admin/fixtures">
                            <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 text-lg">
                                <Calendar className="h-8 w-8" />
                                Nuevo Evento
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Estado del Sistema</CardTitle>
                        <CardDescription>
                            Información general de la Copa UNC.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Estado</span>
                                <span className="text-sm text-green-600 font-bold">En Curso</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Admin Activo</span>
                                <span className="text-sm text-muted-foreground">Super Admin</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Versión</span>
                                <span className="text-sm text-muted-foreground">v1.0.0</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
