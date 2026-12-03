import { TournamentTree } from "@/components/bracket/tournament-tree"
import { getBracketVisibility } from "@/app/actions/settings"
import prisma from "@/lib/prisma"
import { ArrowLeft, Lock } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"

export const dynamic = 'force-dynamic'

export default async function BracketPage() {
    // Check if bracket should be visible
    const isVisible = await getBracketVisibility()

    if (!isVisible) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center px-4">
                <div className="text-center max-w-md">
                    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-12">
                        <Lock className="h-20 w-20 mx-auto text-gray-500 mb-6" />
                        <h1 className="text-3xl font-black text-white mb-4">Próximamente</h1>
                        <p className="text-gray-400 mb-8">
                            Las llaves de las fases finales estarán disponibles cuando el torneo avance a esta etapa.
                        </p>
                        <Link href="/">
                            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Volver al Inicio
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Fetch non-group stage matches
    const matches = await prisma.match.findMany({
        where: {
            stage: {
                not: "GROUP_STAGE"
            }
        },
        include: {
            homeTeam: true,
            visitorTeam: true,
            sport: true
        },
        orderBy: [
            { stage: 'asc' },
            { date: 'asc' }
        ]
    })

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white pb-20">
            {/* Header */}
            <div className="bg-gradient-to-b from-unc-fire/20 to-transparent pt-12 pb-8 px-4 border-b border-unc-yellow/20">
                <div className="container mx-auto max-w-7xl">
                    <Link href="/">
                        <Button variant="ghost" className="text-white/60 hover:text-white mb-6 pl-0 hover:bg-transparent">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Volver al Inicio
                        </Button>
                    </Link>

                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-gradient-to-br from-unc-yellow to-unc-orange rounded-lg">
                            <svg className="h-8 w-8 text-black" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5zm0 18c-4.41 0-8-3.59-8-8V7.89l8-4.67 8 4.67V12c0 4.41-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-unc-yellow via-unc-orange to-unc-fire">
                                Llaves del Torneo
                            </h1>
                            <p className="text-xl text-white/60 font-medium">
                                El camino a la copa UNC 2025
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bracket Tree */}
            <div className="container mx-auto max-w-7xl px-4 py-12">
                <TournamentTree matches={matches} />
            </div>

            {/* Legend */}
            <div className="container mx-auto max-w-7xl px-4 mt-12">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-unc-yellow mb-4 uppercase tracking-wider">Leyenda</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-unc-yellow"></div>
                            <span className="text-gray-300">Equipo ganador (destacado en amarillo)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                            <span className="text-gray-300">Equipo perdedor</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-gray-700"></div>
                            <span className="text-gray-300">TBD - Por definir</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
