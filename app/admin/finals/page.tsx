import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { FinalsManager } from "@/components/admin/finals-manager"

export const metadata = {
    title: "Gestor de Finales - Copa UNC",
    description: "Administración de Semifinales y Gran Final"
}

async function getFinalsData() {
    const sports = await prisma.sport.findMany({
        where: {
            type: "TEAM_MATCH" // Solo deportes colectivos tienen eliminatorias
        },
        select: {
            id: true,
            name: true,
            icon: true
        },
        orderBy: {
            name: "asc"
        }
    })

    return { sports }
}

async function getFinalsMatches(sportId: string) {
    const [matches, teams] = await Promise.all([
        prisma.match.findMany({
            where: {
                sportId,
                stage: {
                    in: ["REPECHAJE", "SEMI_FINAL", "THIRD_PLACE", "FINAL"]
                }
            },
            include: {
                homeTeam: {
                    select: {
                        id: true,
                        name: true,
                        shortName: true,
                        logoUrl: true
                    }
                },
                visitorTeam: {
                    select: {
                        id: true,
                        name: true,
                        shortName: true,
                        logoUrl: true
                    }
                },
                sport: {
                    select: {
                        name: true,
                        type: true,
                        icon: true
                    }
                }
            },
            orderBy: [
                { stage: "asc" },
                { createdAt: "asc" }
            ]
        }),
        // Get all teams that have participated in this sport
        prisma.organization.findMany({
            where: {
                OR: [
                    {
                        homeMatches: {
                            some: {
                                sportId
                            }
                        }
                    },
                    {
                        visitorMatches: {
                            some: {
                                sportId
                            }
                        }
                    }
                ]
            },
            select: {
                id: true,
                name: true,
                shortName: true,
                logoUrl: true
            },
            orderBy: {
                name: "asc"
            }
        })
    ])

    return { matches, teams }
}

export default async function FinalsPage({
    searchParams
}: {
    searchParams: Promise<{ sport?: string }>
}) {
    const session = await auth()

    if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
        redirect("/auth/signin")
    }

    const params = await searchParams
    const { sports } = await getFinalsData()

    // Get matches for selected sport
    const selectedSportId = params.sport || sports[0]?.id
    const finalsData = selectedSportId ? await getFinalsMatches(selectedSportId) : { matches: [], teams: [] }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Gestor de Fase Final</h1>
                    <p className="text-gray-400 mt-1">
                        Administra Repechaje, Semifinales y Gran Final
                    </p>
                </div>
            </div>

            <FinalsManager
                sports={sports}
                matches={finalsData.matches}
                teams={finalsData.teams}
                selectedSportId={selectedSportId}
            />
        </div>
    )
}
