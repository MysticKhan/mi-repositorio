import { getOrganizations, deleteOrganization } from "@/app/actions/organizations"
import { AddOrganizationForm } from "@/components/admin/add-organization-form"
import { EditOrganizationDialog } from "@/components/admin/edit-organization-dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { OrganizationType } from "@prisma/client"
import Image from "next/image"

const organizationTypeLabels: Record<OrganizationType, string> = {
    FACULTY: "Facultad",
    CAREER: "Carrera",
    BRANCH: "Filial",
}

const organizationTypeBadgeColor: Record<OrganizationType, string> = {
    FACULTY: "bg-blue-100 text-blue-800 border-blue-200",
    CAREER: "bg-green-100 text-green-800 border-green-200",
    BRANCH: "bg-purple-100 text-purple-800 border-purple-200",
}

async function OrganizationsTable() {
    const result = await getOrganizations()

    if (!result.success || !result.data) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
                Error al cargar las organizaciones
            </div>
        )
    }

    const organizations = result.data

    if (organizations.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                No hay organizaciones registradas. Agrega la primera usando el botón de arriba.
            </div>
        )
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">Logo</TableHead>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Nombre Corto</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead className="text-right">Puntos Totales</TableHead>
                        <TableHead className="w-[100px]">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {organizations.map((org) => (
                        <TableRow key={org.id}>
                            <TableCell>
                                {org.logoUrl ? (
                                    <div className="relative w-12 h-12">
                                        <Image
                                            src={org.logoUrl}
                                            alt={`Logo de ${org.name}`}
                                            fill
                                            className="object-contain rounded"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                                        Sin logo
                                    </div>
                                )}
                            </TableCell>
                            <TableCell className="font-medium">{org.name}</TableCell>
                            <TableCell>{org.shortName || "-"}</TableCell>
                            <TableCell>
                                <Badge
                                    variant="outline"
                                    className={organizationTypeBadgeColor[org.type]}
                                >
                                    {organizationTypeLabels[org.type]}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                                <span className="text-2xl text-unc-fire">{org.totalPoints}</span>
                                <span className="text-xs text-muted-foreground ml-1">pts</span>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <EditOrganizationDialog organization={org} />
                                    <form action={async () => {
                                        "use server"
                                        await deleteOrganization(org.id)
                                    }}>
                                        <Button
                                            type="submit"
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </form>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function OrganizationsPage() {
    const session = await auth()

    // Protección RBAC: Los Organizadores no pueden ver esta página
    if (session?.user?.role === "ORGANIZER") {
        redirect("/admin/dashboard")
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Organizaciones</h1>
                    <p className="text-muted-foreground">
                        Gestiona las entidades competidoras de la Copa UNC
                    </p>
                </div>
                <AddOrganizationForm />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Listado de Organizaciones</CardTitle>
                    <CardDescription>
                        Todas las organizaciones registradas en el sistema, ordenadas por puntaje total
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <OrganizationsTable />
                </CardContent>
            </Card>
        </div>
    )
}
