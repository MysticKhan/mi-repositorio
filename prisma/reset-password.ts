import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

async function main() {
    const email = process.env.RESET_EMAIL?.trim()
    const password = process.env.RESET_NEW_PASSWORD
    delete process.env.RESET_NEW_PASSWORD
    if (!email || !password?.trim()) {
        console.error("Faltan RESET_EMAIL o RESET_NEW_PASSWORD.")
        process.exitCode = 2
        return
    }
    // El inicio de sesión recorta los extremos antes de comparar con bcrypt.
    if (password !== password.trim()) {
        console.error("La contraseña no puede empezar ni terminar con espacios.")
        process.exitCode = 2
        return
    }
    if (bcrypt.truncates(password)) {
        console.error("La contraseña supera el límite de 72 bytes de bcrypt.")
        process.exitCode = 2
        return
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const prisma = new PrismaClient()
    try {
        await prisma.user.update({
            where: { email },
            data: { password: hashedPassword },
            select: { id: true },
        })
        console.log("Contraseña actualizada.")
    } finally {
        await prisma.$disconnect()
    }
}

main().catch(() => {
    console.error("Error al restablecer la contraseña.")
    process.exitCode = 2
})
