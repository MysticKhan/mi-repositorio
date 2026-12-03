import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Calendar, Users, ArrowRight, Flame } from "lucide-react"
import { Leaderboard } from "@/components/leaderboard"
import { FixtureList } from "@/components/fixture-list"
import { SponsorBanner } from "@/components/sponsor-banner"
import { FanTicker } from "@/components/fan-ticker"
import { AnimatedHero } from "@/components/home/animated-hero"
import { HeroPodium } from "@/components/home/HeroPodium"
import { getBracketVisibility } from "@/app/actions/settings"
import { getSystemSettings } from "@/app/actions/toggle-podium"
import prisma from "@/lib/prisma"

export default async function Home() {
  const showBracket = await getBracketVisibility()
  const settings = await getSystemSettings()

  // Fetch TOP 3 organizations for podium if enabled
  let topThree: any[] = []
  if (settings?.showGeneralPodium) {
    topThree = await prisma.organization.findMany({
      orderBy: { totalPoints: 'desc' },
      take: 3,
      select: {
        id: true,
        name: true,
        shortName: true,
        logoUrl: true,
        totalPoints: true
      }
    })
  }

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Fan Ticker - Mensajes de la Hinchada */}
      <FanTicker />

      {/* Hero Section - Ultra Dinámico con Framer Motion */}
      <AnimatedHero />

      {/* Hero Podium - TOP 3 Organizations (if enabled) */}
      {settings?.showGeneralPodium && topThree.length >= 3 && (
        <HeroPodium organizations={topThree as any} />
      )}

      {/* Sponsor Banner - Top Placement */}
      <SponsorBanner placement="TOP" />

      {/* Leaderboard Section */}
      <section id="leaderboard" className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-6 text-center mb-12">
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-gradient-to-r from-unc-red via-unc-fire to-unc-orange text-white font-bold">
              <Trophy className="h-5 w-5" />
              Clasificación Oficial
            </div>
            <h2 className="text-4xl font-black tracking-tighter sm:text-5xl md:text-6xl bg-gradient-to-r from-white via-yellow-200 to-yellow-400 bg-clip-text text-transparent drop-shadow-lg">
              Tabla General
            </h2>
            <p className="max-w-[700px] text-gray-300 md:text-xl/relaxed font-medium">
              Puntaje acumulado de todas las competencias deportivas.
            </p>
          </div>
          <Leaderboard />
          <div className="flex flex-col md:flex-row justify-center gap-4 mt-8">
            <Link href="/standings">
              <Button variant="outline" size="lg" className="gap-2 bg-white/5 border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-sm font-bold px-8 py-6 group">
                Ver Tabla de Posiciones
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            {showBracket && (
              <Link href="/bracket">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-unc-yellow via-unc-orange to-unc-fire hover:opacity-90 text-black font-black px-8 py-6 group shadow-xl shadow-unc-yellow/30 animate-pulse">
                  🏆 VER LLAVES DE LA FASE FINAL
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-20 bg-gradient-to-br from-gray-800 via-gray-900 to-black relative overflow-hidden">
        {/* Efectos de fondo */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-unc-fire rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-unc-orange rounded-full blur-3xl"></div>
        </div>

        <div className="container px-4 md:px-6 relative z-10">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Card 1 */}
            <Card className="group hover:shadow-2xl hover:shadow-unc-red/20 transition-all duration-300 border-2 border-transparent hover:border-unc-red bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-unc-red/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4 relative z-10">
                <div className="p-5 rounded-full bg-gradient-to-br from-unc-red to-unc-fire group-hover:scale-110 transition-transform duration-300 shadow-xl">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-black text-white">8 Deportes</h3>
                <p className="text-gray-300 leading-relaxed">
                  Futsal, Volley, Handball, Básquet y más. Modalidades masculinas y femeninas.
                </p>
              </CardContent>
            </Card>

            {/* Card 2 */}
            <Card className="group hover:shadow-2xl hover:shadow-unc-orange/20 transition-all duration-300 border-2 border-transparent hover:border-unc-orange bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-unc-orange/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4 relative z-10">
                <div className="p-5 rounded-full bg-gradient-to-br from-unc-fire to-unc-orange group-hover:scale-110 transition-transform duration-300 shadow-xl">
                  <Users className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-black text-white">12 Facultades</h3>
                <p className="text-gray-300 leading-relaxed">
                  Todas las carreras de la UNC compitiendo por la gloria y la Copa Challenger.
                </p>
              </CardContent>
            </Card>

            {/* Card 3 */}
            <Card className="group hover:shadow-2xl hover:shadow-yellow-500/20 transition-all duration-300 border-2 border-transparent hover:border-yellow-500 bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4 relative z-10">
                <div className="p-5 rounded-full bg-gradient-to-br from-unc-orange to-unc-yellow group-hover:scale-110 transition-transform duration-300 shadow-xl">
                  <Calendar className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-black text-white">1 Semana de Juego</h3>
                <p className="text-gray-300 leading-relaxed">
                  Una semana intensa de competencia. Finales emocionantes y premios increíbles.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Fixture List Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-6 text-center mb-12">
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-gradient-to-r from-unc-fire via-unc-orange to-unc-yellow text-white font-bold">
              <Flame className="h-5 w-5 animate-pulse" />
              Próximos Partidos
            </div>
            <h2 className="text-4xl font-black tracking-tighter sm:text-5xl md:text-6xl bg-gradient-to-r from-white via-orange-200 to-orange-400 bg-clip-text text-transparent drop-shadow-lg">
              Partidos de Hoy
            </h2>
            <p className="max-w-[700px] text-gray-300 md:text-xl/relaxed font-medium">
              No te pierdas ningún encuentro. Vení a alentar a tu equipo.
            </p>
          </div>
          <FixtureList />
          <div className="flex justify-center mt-10">
            <Link href="/fixture">
              <Button variant="outline" size="lg" className="gap-2 bg-white/5 border-2 border-white/20 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-sm font-bold px-8 py-6 group">
                Ver Calendario Completo
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Sponsor Banner - Footer Placement */}
      <SponsorBanner placement="FOOTER" />
    </main>
  )
}
