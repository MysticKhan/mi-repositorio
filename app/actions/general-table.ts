'use server'

import prisma from "@/lib/prisma"
import { OrganizationType } from "@prisma/client"

/**
 * Updates the General Table points for all organizations.
 * Implements the "Dead Point" rule (Art. 191-192).
 */
export async function updateGeneralTable() {
    try {
        // 1. Fetch all Organizations
        const organizations = await prisma.organization.findMany({
            include: {
                generalScoreLogs: true
            }
        })

        for (const org of organizations) {
            // 2. Calculate Base Points from Logs
            // Logs are created when a team wins a trophy (Gold/Silver/Bronze)
            // Gold = 100, Silver = 75, Bronze = 50

            // Group logs by Sport/Discipline to apply Dead Point Rule
            // Assuming 'reason' contains the sport name, e.g., "Futsal Masculino - Oro"

            const pointsBySport: Record<string, number[]> = {}

            for (const log of org.generalScoreLogs) {
                const sportName = log.reason.split('-')[0].trim() // Simple heuristic
                if (!pointsBySport[sportName]) pointsBySport[sportName] = []
                pointsBySport[sportName].push(log.points)
            }

            let totalPoints = 0

            // 3. Apply Dead Point Rule
            // "Si una Facultad gana Oro y Plata en la misma disciplina, SOLO suma los 100pts del Oro."
            for (const sport in pointsBySport) {
                const points = pointsBySport[sport].sort((a, b) => b - a) // Descending

                // Take the highest point value for this sport
                // If they have 100 and 75, we only take 100.
                // If they have 75 and 50, we take 75.
                // Wait, rule says "Oro y Plata". Does it apply to "Plata y Bronce"?
                // "En individuales... si una Facultad gana Oro y Plata... SOLO suma los 100pts"
                // Implies we only count the BEST result per discipline per organization?
                // Let's assume yes for safety, or strictly follow "Oro y Plata".
                // Strict interpretation: If (Has 100 AND Has 75), ignore 75.
                // But what if they have 100 and 100 (impossible in same category usually)?
                // Let's implement: Max points per discipline.

                totalPoints += points[0]
            }

            // 4. Update Organization
            await prisma.organization.update({
                where: { id: org.id },
                data: { totalPoints }
            })
        }

        return { success: true }

    } catch (error) {
        console.error("Error updating general table:", error)
        return { error: "Failed to update general table" }
    }
}
