'use server'

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

/**
 * Toggle the visibility of the general podium on the home page
 */
export async function toggleGeneralPodium(showPodium: boolean) {
    try {
        // Update or create the system settings using Prisma model
        await prisma.systemSettings.upsert({
            where: { key: 'showGeneralPodium' },
            update: { value: showPodium ? '1' : '0' },
            create: {
                key: 'showGeneralPodium',
                value: showPodium ? '1' : '0'
            }
        })

        revalidatePath('/')
        revalidatePath('/admin/dashboard')

        return { success: true }
    } catch (error) {
        console.error("Error toggling podium:", error)
        return { success: false, error: "No se pudo actualizar la configuración" }
    }
}

/**
 * Get system settings including podium visibility
 */
export async function getSystemSettings() {
    try {
        const setting = await prisma.systemSettings.findUnique({
            where: { key: 'showGeneralPodium' }
        })

        if (setting) {
            return {
                showGeneralPodium: setting.value === '1'
            }
        }

        // Return defaults if no settings exist
        return {
            showGeneralPodium: false
        }
    } catch (error) {
        console.error("Error fetching settings:", error)
        return {
            showGeneralPodium: false
        }
    }
}

