import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { SportType, OrganizationType } from "@prisma/client"
import { GeneratorForm } from "@/components/admin/generator-form"

export default async function GeneratorPage() {
    const session = await auth()
    const userRole = session?.user?.role as string

    if (!session || (userRole !== "SUPER_ADMIN" && userRole !== "ADMIN")) {
        redirect("/admin/dashboard")
    }

    // Fetch Team Sports
    const sports = await prisma.sport.findMany({
        where: { type: SportType.TEAM_MATCH }
    })

    // Fetch Organizations (Faculties/Careers/Branches)
    const organizations = await prisma.organization.findMany({
        where: {
            type: { in: [OrganizationType.FACULTY, OrganizationType.CAREER, OrganizationType.BRANCH] }
        },
        orderBy: { name: 'asc' }
    })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Generador de Fixture</h1>
            </div>

            <div className="bg-card rounded-xl border shadow-sm p-6">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-2">Configuración de Grupos</h2>
                    <p className="text-muted-foreground text-sm">
                        Selecciona un deporte y distribuye los equipos en los grupos.
                        El sistema generará automáticamente todos los cruces (Round Robin).
                    </p>
                </div>

                <GeneratorForm
                    sports={sports}
                    organizations={organizations}
                />
            </div>
        </div>
    )
}
