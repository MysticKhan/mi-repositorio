import { getActiveSponsors } from "@/app/actions/sponsors"
import Image from "next/image"

export async function SponsorBanner({ placement }: { placement: "TOP" | "FOOTER" }) {
    const sponsors = await getActiveSponsors()
    const filteredSponsors = sponsors.filter(s => s.placement === placement)

    if (filteredSponsors.length === 0) return null

    return (
        <div className="w-full py-8">
            <div className="container mx-auto">
                <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
                    {filteredSponsors.map((sponsor: any) => (
                        <a
                            key={sponsor.id}
                            href={sponsor.linkUrl || "#"}
                            target={sponsor.linkUrl ? "_blank" : "_self"}
                            rel="noreferrer"
                            className="transition-transform hover:scale-105 opacity-80 hover:opacity-100 grayscale hover:grayscale-0 duration-300"
                        >
                            <div className="relative h-12 w-32 md:h-16 md:w-40">
                                <img
                                    src={sponsor.logoUrl}
                                    alt={sponsor.name}
                                    className="object-contain h-full w-full"
                                />
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    )
}
