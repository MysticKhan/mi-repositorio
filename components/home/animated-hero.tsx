"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Calendar, Trophy, ArrowRight, Star } from "lucide-react"

export function AnimatedHero() {
    return (
        <section className="relative overflow-hidden min-h-[85vh] flex items-center justify-center">
            {/* Fondo animado con gradientes */}
            <div className="absolute inset-0 bg-gradient-to-br from-unc-red via-unc-fire to-unc-orange opacity-90"></div>

            {/* Patrón de fondo con círculos */}
            <div className="absolute inset-0 opacity-10">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 8, repeat: Infinity }}
                    className="absolute top-10 left-10 w-72 h-72 bg-unc-yellow rounded-full blur-3xl"
                />
                <motion.div
                    animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 10, repeat: Infinity, delay: 1 }}
                    className="absolute bottom-10 right-10 w-96 h-96 bg-unc-orange rounded-full blur-3xl"
                />
            </div>

            <div className="container relative z-10 px-4 md:px-6">
                <div className="flex flex-col items-center text-center space-y-8">
                    {/* Logo Tipográfico Animado con Aura Neón */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="relative group cursor-default"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-unc-red via-unc-fire to-unc-yellow opacity-20 blur-3xl rounded-full group-hover:opacity-40 transition-opacity duration-1000"></div>
                        <div className="relative flex flex-col items-center">
                            <h1 className="text-7xl md:text-9xl font-black tracking-tighter italic transform -skew-x-12 flex flex-col md:block">
                                <motion.span
                                    initial={{ x: -100, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 100, delay: 0.2 }}
                                    className="bg-clip-text text-transparent bg-gradient-to-r from-unc-red via-unc-fire to-unc-orange drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] [text-shadow:0_0_20px_#C8102E,0_0_40px_#FF4500] text-stroke"
                                >
                                    COPA
                                </motion.span>
                                <motion.span
                                    initial={{ x: 100, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 100, delay: 0.4 }}
                                    className="ml-0 md:ml-4 bg-clip-text text-transparent bg-gradient-to-r from-unc-orange via-unc-yellow to-white drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] [text-shadow:0_0_20px_#FF6B35,0_0_40px_#FFD700] text-stroke"
                                >
                                    UNC
                                </motion.span>
                            </h1>
                            <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.8, delay: 0.6 }}
                                className="mt-4 px-6 py-1 bg-gradient-to-r from-transparent via-white/50 to-transparent w-full h-px shadow-[0_0_15px_#fff]"
                            />
                            <motion.span
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="mt-4 text-4xl md:text-5xl font-black text-white tracking-[0.5em] uppercase drop-shadow-xl [text-shadow:0_0_15px_#FFD700,0_0_30px_#FF6B35] text-stroke-sm"
                            >
                                2026
                            </motion.span>
                        </div>
                    </motion.div>

                    {/* Descripción */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="max-w-[700px] text-lg md:text-xl text-white/95 leading-relaxed font-bold drop-shadow-md"
                    >
                        El evento deportivo universitario más grande de Paraguay.
                        <br />
                        <span className="text-yellow-200 font-black uppercase tracking-wide">Facultades unidas por la gloria.</span>
                    </motion.p>

                    {/* Botones de acción */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2 }}
                        className="flex flex-col sm:flex-row gap-6 mt-8"
                    >
                        <Link href="/fixture">
                            <Button
                                size="lg"
                                className="relative overflow-hidden bg-white text-unc-red font-black text-xl px-12 py-8 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_50px_rgba(255,215,0,0.6)] transition-all transform hover:-translate-y-1 hover:scale-105 border-2 border-white skew-x-[-10deg]"
                            >
                                <span className="skew-x-[10deg] flex items-center gap-2">
                                    <Calendar className="h-6 w-6" />
                                    VER FIXTURE
                                </span>
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-200%] animate-[shimmer_2s_infinite]"></div>
                            </Button>
                        </Link>
                        <Link href="#leaderboard">
                            <Button
                                size="lg"
                                variant="outline"
                                className="relative overflow-hidden bg-black/30 text-white border-2 border-white/50 font-black text-xl px-12 py-8 backdrop-blur-md shadow-2xl hover:bg-black/50 hover:border-unc-yellow hover:text-unc-yellow transition-all transform hover:-translate-y-1 hover:scale-105 skew-x-[-10deg]"
                            >
                                <span className="skew-x-[10deg] flex items-center gap-2">
                                    <Trophy className="h-6 w-6" />
                                    TABLA GENERAL
                                </span>
                            </Button>
                        </Link>
                    </motion.div>
                </div>
            </div>

            {/* Onda decorativa inferior */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-gray-900 to-transparent"></div>
        </section>
    )
}
