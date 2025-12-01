import prisma from "@/lib/prisma"
import { Trophy, Medal } from "lucide-react"
import { cn } from "@/lib/utils"

export async function Leaderboard() {
    const organizations = await prisma.organization.findMany({
        orderBy: {
            totalPoints: "desc",
        },
    })

    return (
        <div className="max-w-4xl mx-auto space-y-4">
            {organizations.map((org, index) => {
                const isTop3 = index < 3
                let rankIcon = null
                let rankColor = "bg-card"
                let textColor = "text-foreground"

                if (index === 0) {
                    rankIcon = <Trophy className="h-6 w-6 text-yellow-500" />
                    rankColor = "bg-yellow-500/10 border-yellow-500/50"
                    textColor = "text-yellow-700 dark:text-yellow-400"
                } else if (index === 1) {
                    rankIcon = <Medal className="h-6 w-6 text-gray-400" />
                    rankColor = "bg-gray-400/10 border-gray-400/50"
                    textColor = "text-gray-700 dark:text-gray-300"
                } else if (index === 2) {
                    rankIcon = <Medal className="h-6 w-6 text-amber-700" />
                    rankColor = "bg-amber-700/10 border-amber-700/50"
                    textColor = "text-amber-900 dark:text-amber-500"
                }

                return (
                    <div
                        key={org.id}
                        className={cn(
                            "flex items-center p-4 rounded-lg border transition-all hover:shadow-md",
                            rankColor
                        )}
                    >
                        <div className="flex items-center justify-center w-12 font-bold text-xl">
                            {rankIcon || <span className="text-muted-foreground">#{index + 1}</span>}
                        </div>

                        <div className="flex-1 ml-4">
                            <div className="flex items-center gap-2">
                                <h3 className={cn("font-bold text-lg", textColor)}>
                                    {org.name}
                                </h3>
                                <span className="text-xs px-2 py-1 rounded-full bg-background/50 text-muted-foreground border">
                                    {org.type === "FACULTY" ? "Facultad" : org.type === "CAREER" ? "Carrera" : "Filial"}
                                </span>
                            </div>
                        </div>

                        <div className="text-right">
                            <span className="block text-2xl font-black text-unc-fire">
                                {org.totalPoints}
                            </span>
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">
                                Puntos
                            </span>
                        </div>
                    </div>
                )
            })}

            {organizations.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                    <p>Aún no hay organizaciones registradas.</p>
                </div>
            )}
        </div>
    )
}
