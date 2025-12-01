import { getFixtureEvents } from "@/app/actions/fixtures"
import { format } from "date-fns"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar } from "lucide-react"
import { FixtureDateGroup } from "@/components/fixture/fixture-date-group"

export default async function FixturePage() {
    const { data: events } = await getFixtureEvents()

    // Group events by date
    const eventsByDate = events.reduce((acc, event) => {
        const dateKey = format(new Date(event.date), "yyyy-MM-dd")
        if (!acc[dateKey]) {
            acc[dateKey] = []
        }
        acc[dateKey].push(event)
        return acc
    }, {} as Record<string, typeof events>)

    const sortedDates = Object.keys(eventsByDate).sort()

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
            <div className="container py-8 md:py-12">
                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-4">
                    <div className="flex items-center w-full md:w-auto">
                        <Link href="/">
                            <Button variant="ghost" className="mr-4 text-white/70 hover:text-white hover:bg-white/10">
                                <ArrowLeft className="mr-2 h-5 w-5" />
                                Volver al Home
                            </Button>
                        </Link>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-center md:text-right">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">FIXTURE</span>
                        <span className="text-unc-yellow ml-2">COMPLETO</span>
                    </h1>
                </div>

                <div className="space-y-12">
                    {sortedDates.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
                            <Calendar className="h-16 w-16 text-white/20 mb-4" />
                            <h3 className="text-2xl font-bold text-white mb-2">No hay eventos programados</h3>
                            <p className="text-white/60">El calendario se actualizará pronto con los próximos partidos.</p>
                        </div>
                    ) : (
                        sortedDates.map((date) => (
                            <FixtureDateGroup
                                key={date}
                                date={date}
                                matches={eventsByDate[date]}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
