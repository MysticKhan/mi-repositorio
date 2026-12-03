import { getSportPodium } from "@/app/actions/podium-data"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Medal } from "lucide-react"
import Image from "next/image"

interface SportPodiumProps {
    sportId: string
}

export async function SportPodium({ sportId }: SportPodiumProps) {
    const podiumData = await getSportPodium(sportId)

    if (!podiumData) {
        return null // Sport not concluded yet
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Medal className="w-8 h-8 text-unc-yellow" />
                <h2 className="text-3xl font-black text-white">Medallero</h2>
            </div>

            {podiumData.type === 'INDIVIDUAL' && podiumData.hasGenderSplit ? (
                <IndividualPodiumWithGender data={podiumData} />
            ) : podiumData.type === 'INDIVIDUAL' ? (
                <IndividualPodiumSingle data={podiumData} />
            ) : (
                <CollectivePodium data={podiumData} />
            )}
        </div>
    )
}

// Individual podium with gender split (tabs)
function IndividualPodiumWithGender({ data }: { data: any }) {
    return (
        <Tabs defaultValue="male" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
                <TabsTrigger value="male">Masculino</TabsTrigger>
                <TabsTrigger value="female">Femenino</TabsTrigger>
            </TabsList>

            <TabsContent value="male" className="space-y-3 mt-4">
                {data.masculine && (
                    <PodiumCards podium={data.masculine} showAthlete={true} />
                )}
            </TabsContent>

            <TabsContent value="female" className="space-y-3 mt-4">
                {data.feminine && (
                    <PodiumCards podium={data.feminine} showAthlete={true} />
                )}
            </TabsContent>
        </Tabs>
    )
}

// Individual podium without gender split
function IndividualPodiumSingle({ data }: { data: any }) {
    const podium = data.masculine || data.feminine

    if (!podium) return null

    return (
        <div className="space-y-3">
            <PodiumCards podium={podium} showAthlete={true} />
        </div>
    )
}

// Collective podium (no athlete names)
function CollectivePodium({ data }: { data: any }) {
    if (!data.medalists) return null

    return (
        <div className="space-y-3">
            <PodiumCards podium={data.medalists} showAthlete={false} />
        </div>
    )
}

// Reusable podium cards component
function PodiumCards({ podium, showAthlete }: { podium: any; showAthlete: boolean }) {
    const medals = [
        {
            key: 'gold',
            emoji: '🥇',
            label: 'Oro',
            color: 'text-yellow-400',
            bgGradient: 'from-yellow-500/20 to-yellow-600/10',
            borderColor: 'border-yellow-500/30'
        },
        {
            key: 'silver',
            emoji: '🥈',
            label: 'Plata',
            color: 'text-gray-300',
            bgGradient: 'from-gray-400/20 to-gray-500/10',
            borderColor: 'border-gray-400/30'
        },
        {
            key: 'bronze',
            emoji: '🥉',
            label: 'Bronce',
            color: 'text-orange-500',
            bgGradient: 'from-orange-500/20 to-orange-600/10',
            borderColor: 'border-orange-500/30'
        }
    ]

    return (
        <>
            {medals.map((medal, index) => {
                const medalist = podium[medal.key]

                if (!medalist || !medalist.organization) return null

                return (
                    <Card
                        key={medal.key}
                        className={`p-4 md:p-6 flex items-center gap-4 hover:scale-[1.02] transition-transform bg-gradient-to-r ${medal.bgGradient} border-2 ${medal.borderColor} backdrop-blur-sm`}
                    >
                        {/* Medal Emoji */}
                        <div className="text-5xl md:text-6xl flex-shrink-0">
                            {medal.emoji}
                        </div>

                        {/* Organization Logo */}
                        <div className="relative w-14 h-14 md:w-16 md:h-16 flex-shrink-0">
                            {medalist.organization.logoUrl ? (
                                <Image
                                    src={medalist.organization.logoUrl}
                                    alt={medalist.organization.name}
                                    fill
                                    className="object-contain drop-shadow-lg"
                                />
                            ) : (
                                <div className="w-full h-full rounded-full bg-gray-700 flex items-center justify-center">
                                    <span className="text-white text-xl font-bold">
                                        {medalist.organization.shortName?.[0] || medalist.organization.name[0]}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className={`font-bold text-sm md:text-base ${medal.color} mb-1`}>
                                {medal.label}
                            </p>
                            <p className="text-white text-lg md:text-2xl font-bold truncate">
                                {medalist.organization.shortName || medalist.organization.name}
                            </p>
                            {showAthlete && medalist.athleteName && (
                                <p className="text-gray-400 text-sm md:text-base truncate">
                                    {medalist.athleteName}
                                </p>
                            )}
                        </div>

                        {/* Place Number */}
                        <div className={`text-4xl md:text-5xl font-black ${medal.color} flex-shrink-0`}>
                            {index + 1}°
                        </div>
                    </Card>
                )
            })}
        </>
    )
}
