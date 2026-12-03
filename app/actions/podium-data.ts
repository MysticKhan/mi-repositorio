'use server'

import prisma from "@/lib/prisma"

type PodiumData = {
    type: 'INDIVIDUAL' | 'COLLECTIVE'
    hasGenderSplit: boolean
    masculine?: {
        gold?: { organization: any; athleteName: string | null }
        silver?: { organization: any; athleteName: string | null }
        bronze?: { organization: any; athleteName: string | null }
    }
    feminine?: {
        gold?: { organization: any; athleteName: string | null }
        silver?: { organization: any; athleteName: string | null }
        bronze?: { organization: any; athleteName: string | null }
    }
    medalists?: {
        gold: { organization: any; athleteName: null }
        silver: { organization: any; athleteName: null }
        bronze: { organization: any; athleteName: null }
    }
}

/**
 * Smart podium data fetcher - auto-detects sport type and returns appropriate data
 */
export async function getSportPodium(sportId: string): Promise<PodiumData | null> {
    try {
        // 1. Get sport info to determine type
        const sport = await prisma.sport.findUnique({
            where: { id: sportId },
            select: { type: true, name: true }
        })

        if (!sport) return null

        // 2. BRANCH: Individual vs Collective
        if (sport.type === 'INDIVIDUAL_EVENT') {
            return await getIndividualPodium(sportId)
        } else {
            return await getCollectivePodium(sportId)
        }
    } catch (error) {
        console.error("Error fetching podium data:", error)
        return null
    }
}

/**
 * CASE A: Individual Sports (Natación, Ajedrez, etc.)
 * Source: IndividualResult table
 */
async function getIndividualPodium(sportId: string): Promise<PodiumData | null> {
    // Query IndividualResult table - get both male and female results
    const results = await prisma.individualResult.findMany({
        where: { sportId },
        include: {
            goldOrganization: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            },
            silverOrganization: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            },
            bronzeOrganization: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            }
        }
    })

    if (results.length === 0) return null

    // Separate by gender
    const masculine = results.find(r => r.gender === 'MALE')
    const feminine = results.find(r => r.gender === 'FEMALE')

    // Build podium structure
    const buildPodium = (result: any) => {
        if (!result) return undefined

        return {
            gold: result.goldOrganization ? {
                organization: result.goldOrganization,
                athleteName: result.goldAthleteName
            } : undefined,
            silver: result.silverOrganization ? {
                organization: result.silverOrganization,
                athleteName: result.silverAthleteName
            } : undefined,
            bronze: result.bronzeOrganization ? {
                organization: result.bronzeOrganization,
                athleteName: result.bronzeAthleteName
            } : undefined
        }
    }

    return {
        type: 'INDIVIDUAL',
        hasGenderSplit: !!masculine && !!feminine,
        masculine: buildPodium(masculine),
        feminine: buildPodium(feminine)
    }
}

/**
 * CASE B: Collective Sports (Futsal, Voley, etc.)
 * Source: Match table (FINAL + THIRD_PLACE)
 */
async function getCollectivePodium(sportId: string): Promise<PodiumData | null> {
    // Get Final match
    const finalMatch = await prisma.match.findFirst({
        where: {
            sportId,
            stage: 'FINAL',
            status: 'FINISHED'
        },
        include: {
            homeTeam: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            },
            visitorTeam: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            }
        }
    })

    // Get Third Place match
    const thirdPlace = await prisma.match.findFirst({
        where: {
            sportId,
            stage: 'THIRD_PLACE',
            status: 'FINISHED'
        },
        include: {
            homeTeam: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            },
            visitorTeam: {
                select: {
                    id: true,
                    name: true,
                    shortName: true,
                    logoUrl: true
                }
            }
        }
    })

    // Sport not concluded if either match is missing
    if (!finalMatch || !thirdPlace) return null

    // Infer medalists from match results
    const gold = (finalMatch.homeScore ?? 0) > (finalMatch.visitorScore ?? 0)
        ? finalMatch.homeTeam
        : finalMatch.visitorTeam

    const silver = (finalMatch.homeScore ?? 0) > (finalMatch.visitorScore ?? 0)
        ? finalMatch.visitorTeam
        : finalMatch.homeTeam

    const bronze = (thirdPlace.homeScore ?? 0) > (thirdPlace.visitorScore ?? 0)
        ? thirdPlace.homeTeam
        : thirdPlace.visitorTeam

    return {
        type: 'COLLECTIVE',
        hasGenderSplit: false,
        medalists: {
            gold: { organization: gold, athleteName: null },
            silver: { organization: silver, athleteName: null },
            bronze: { organization: bronze, athleteName: null }
        }
    }
}
