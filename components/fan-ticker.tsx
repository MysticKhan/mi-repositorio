import { getActiveFanMessages } from "@/app/actions/fan-messages"


export async function FanTicker() {
    const messages = await getActiveFanMessages()

    if (messages.length === 0) return null

    // Duplicate messages enough times to ensure smooth scrolling even on large screens
    // If we have few messages, we need more copies.
    const displayMessages = messages.length < 5
        ? Array(20).fill(messages).flat()
        : Array(10).fill(messages).flat()

    return (
        <div className="w-full bg-neutral-950 border-b border-white/10 text-white overflow-hidden py-2.5 relative z-50 shadow-sm">
            <div className="animate-marquee whitespace-nowrap flex items-center">
                {displayMessages.map((msg, idx) => (
                    <div key={`${msg.id}-${idx}`} className="flex items-center mx-6 text-sm md:text-base font-medium">
                        <span className="text-unc-fire mr-6 text-lg">•</span>
                        <span className="text-white font-bold uppercase mr-2 tracking-wide">{msg.author}:</span>
                        <span className="text-yellow-400 italic">"{msg.text}"</span>
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 120s linear infinite; /* Slower speed for better readability */
                    display: flex;
                    min-width: 200%; /* Ensure container is wide enough */
                }
                .animate-marquee:hover {
                    animation-play-state: paused;
                }
            `}</style>
        </div>
    )
}
