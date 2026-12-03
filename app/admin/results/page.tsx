import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getSports } from "@/app/actions/sports"
import { getOrganizations } from "@/app/actions/organizations"
import prisma from "@/lib/prisma"
import { ResultsClient } from "@/components/admin/results-client"

export default async function ResultsPage() {
    const session = await auth()

    const userRole = session?.user?.role as string
    if (!session || (userRole !== "SUPER_ADMIN" && userRole !== "ADMIN" && userRole !== "ORGANIZER")) {
        redirect("/admin/dashboard")
    }

    // Fetch sports and organizations
    const { data: sports } = await getSports()
    const { data: organizations } = await getOrganizations()

    // Fetch all matches with their relations
    const matches = await prisma.match.findMany({
        include: {
            sport: true,
            homeTeam: true,
            visitorTeam: true
        },
        orderBy: [
            { date: 'asc' },
            { stage: 'asc' }
        ]
    })

    // Fetch all individual results
    const individualResults = await prisma.individualResult.findMany({
        include: {
            sport: true,
            goldOrganization: true,
            silverOrganization: true,
            bronzeOrganization: true
        },
        orderBy: { createdAt: 'desc' }
    })

    // Serialize dates for matches
    const serializedMatches = matches.map(match => ({
        ...match,
        date: match.date.toISOString(),
        createdAt: match.createdAt.toISOString(),
        updatedAt: match.updatedAt.toISOString(),
        sport: {
            ...match.sport,
            createdAt: match.sport.createdAt.toISOString(),
            updatedAt: match.sport.updatedAt.toISOString()
        },
        homeTeam: match.homeTeam ? {
            ...match.homeTeam,
            createdAt: match.homeTeam.createdAt.toISOString(),
            updatedAt: match.homeTeam.updatedAt.toISOString()
        } : null,
        visitorTeam: match.visitorTeam ? {
            ...match.visitorTeam,
            createdAt: match.visitorTeam.createdAt.toISOString(),
            updatedAt: match.visitorTeam.updatedAt.toISOString()
        } : null
    }))

    // Serialize dates for individual results
    const serializedIndividualResults = individualResults.map(result => ({
        ...result,
        createdAt: result.createdAt.toISOString(),
        updatedAt: result.updatedAt.toISOString(),
        sport: {
            ...result.sport,
            createdAt: result.sport.createdAt.toISOString(),
            updatedAt: result.sport.updatedAt.toISOString()
        },
        goldOrganization: result.goldOrganization ? {
            ...result.goldOrganization,
            createdAt: result.goldOrganization.createdAt.toISOString(),
            updatedAt: result.goldOrganization.updatedAt.toISOString()
        } : null,
        silverOrganization: result.silverOrganization ? {
            ...result.silverOrganization,
            createdAt: result.silverOrganization.createdAt.toISOString(),
            updatedAt: result.silverOrganization.updatedAt.toISOString()
        } : null,
        bronzeOrganization: result.bronzeOrganization ? {
            ...result.bronzeOrganization,
            createdAt: result.bronzeOrganization.createdAt.toISOString(),
            updatedAt: result.bronzeOrganization.updatedAt.toISOString()
        } : null
    }))

    return (
        <ResultsClient
            sports={sports || []}
            matches={serializedMatches}
            individualResults={serializedIndividualResults}
            organizations={organizations || []}
        />
    )
}
