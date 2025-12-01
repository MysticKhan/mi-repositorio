"use client"

import { motion } from "framer-motion"
import { Calendar } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { FixtureCard } from "@/components/fixture/fixture-card"

interface FixtureDateGroupProps {
    date: string
    matches: any[] // Using any[] for simplicity as the type is complex, but in a real app should be typed
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 50 } }
}

export function FixtureDateGroup({ date, matches }: FixtureDateGroupProps) {
    return (
        <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="space-y-4"
        >
            <motion.h2 variants={item} className="text-xl md:text-2xl font-black flex items-center text-unc-yellow drop-shadow-md">
                <Calendar className="mr-3 h-6 w-6 text-unc-orange" />
                <span className="capitalize">
                    {format(new Date(date + "T00:00:00"), "EEEE d 'de' MMMM", { locale: es })}
                </span>
            </motion.h2>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {matches.map((match) => (
                    <motion.div key={match.id} variants={item}>
                        <FixtureCard match={match} />
                    </motion.div>
                ))}
            </div>
        </motion.div>
    )
}
