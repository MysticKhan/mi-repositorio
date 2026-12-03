"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Trophy } from "lucide-react"

interface Organization {
    id: string
    name: string
    shortName: string | null
    logoUrl: string | null
    totalPoints: number
}

interface HeroPodiumProps {
    organizations: [Organization, Organization, Organization]
}

export function HeroPodium({ organizations }: HeroPodiumProps) {
    const [gold, silver, bronze] = organizations

    return (
        <div className="relative py-20 bg-gradient-to-b from-black via-gray-900 to-black overflow-hidden">
            {/* Animated Background Effects */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-unc-yellow rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-unc-orange rounded-full blur-3xl animate-pulse delay-1000" />
            </div>

            {/* Title */}
            <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center mb-16 relative z-10"
            >
                <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-unc-yellow via-unc-orange to-unc-yellow mb-4">
                    🏆 PODIO GENERAL 🏆
                </h2>
                <p className="text-gray-400 text-lg md:text-xl">
                    Los mejores de la Copa UNC
                </p>
            </motion.div>

            {/* Podium Stage */}
            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <div className="grid grid-cols-3 gap-4 md:gap-8 items-end">
                    {/* 2nd Place - Silver (Left) */}
                    <PodiumPillar
                        org={silver}
                        place={2}
                        height="h-48 md:h-64"
                        gradient="from-gray-300 via-gray-400 to-gray-600"
                        delay={0.2}
                        glowColor="silver"
                    />

                    {/* 1st Place - Gold (Center) */}
                    <PodiumPillar
                        org={gold}
                        place={1}
                        height="h-64 md:h-80"
                        gradient="from-yellow-300 via-yellow-500 to-yellow-700"
                        delay={0}
                        glowColor="gold"
                    />

                    {/* 3rd Place - Bronze (Right) */}
                    <PodiumPillar
                        org={bronze}
                        place={3}
                        height="h-40 md:h-48"
                        gradient="from-orange-400 via-orange-600 to-orange-800"
                        delay={0.4}
                        glowColor="bronze"
                    />
                </div>
            </div>
        </div>
    )
}

interface PodiumPillarProps {
    org: Organization
    place: number
    height: string
    gradient: string
    delay: number
    glowColor: 'gold' | 'silver' | 'bronze'
}

function PodiumPillar({ org, place, height, gradient, delay, glowColor }: PodiumPillarProps) {
    const glowColors = {
        gold: 'shadow-yellow-500/50',
        silver: 'shadow-gray-400/50',
        bronze: 'shadow-orange-500/50'
    }

    return (
        <motion.div
            initial={{ y: 400, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
                type: "spring",
                damping: 20,
                stiffness: 100,
                delay
            }}
            className={`${height} relative flex flex-col items-center justify-start pt-4 md:pt-8 rounded-t-3xl bg-gradient-to-b ${gradient} shadow-2xl ${glowColors[glowColor]}`}
        >
            {/* Place Badge */}
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: delay + 0.5, type: "spring", stiffness: 200 }}
                className="absolute -top-6 md:-top-8 left-1/2 -translate-x-1/2 bg-white text-black rounded-full w-12 h-12 md:w-16 md:h-16 flex items-center justify-center font-black text-2xl md:text-3xl shadow-xl border-4 border-gray-900"
            >
                {place}
            </motion.div>

            {/* Trophy Icon */}
            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: delay + 0.6, type: "spring" }}
                className="mb-2 md:mb-4"
            >
                <Trophy className="w-8 h-8 md:w-12 md:h-12 text-white drop-shadow-lg" />
            </motion.div>

            {/* Logo */}
            <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: delay + 0.7 }}
                className="relative w-20 h-20 md:w-32 md:h-32 mb-2 md:mb-4"
            >
                {org.logoUrl ? (
                    <Image
                        src={org.logoUrl}
                        alt={org.name}
                        fill
                        className="object-contain drop-shadow-2xl"
                    />
                ) : (
                    <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center">
                        <span className="text-white text-2xl md:text-4xl font-bold">
                            {org.shortName?.[0] || org.name[0]}
                        </span>
                    </div>
                )}
            </motion.div>

            {/* Name */}
            <h3 className="text-white text-sm md:text-2xl font-bold text-center px-2 mb-1 md:mb-2 leading-tight">
                {org.shortName || org.name}
            </h3>

            {/* Points */}
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: delay + 0.9, type: "spring" }}
                className="bg-white/20 backdrop-blur-sm px-3 md:px-4 py-1 md:py-2 rounded-full"
            >
                <p className="text-white text-xs md:text-xl font-black">
                    {org.totalPoints} pts
                </p>
            </motion.div>
        </motion.div>
    )
}
