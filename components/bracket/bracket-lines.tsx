"use client"

import { useBracketCoordinates } from "@/hooks/use-bracket-coordinates"

interface BracketLinesProps {
    connections: {
        from: string
        to: string
        color?: string
    }[]
}

export function BracketLines({ connections }: BracketLinesProps) {
    const paths = useBracketCoordinates(connections)

    return (
        <svg className="absolute inset-0 pointer-events-none w-full h-full overflow-visible" style={{ zIndex: 0 }}>
            {paths.map((path, index) => (
                <path
                    key={index}
                    d={path.d}
                    fill="none"
                    stroke={path.color || "#F97316"} // UNC Orange default
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="opacity-80 drop-shadow-md transition-all duration-500 ease-in-out"
                />
            ))}
        </svg>
    )
}
