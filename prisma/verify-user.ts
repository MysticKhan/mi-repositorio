import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

async function main() {
    const email = process.env.VERIFY_EMAIL?.trim()
    const password = process.env.VERIFY_PASSWORD?.trim()
    delete process.env.VERIFY_PASSWORD
    if (!email || !password) {
        console.error("Faltan VERIFY_EMAIL o VERIFY_PASSWORD.")
        process.exitCode = 2
        return
    }

    const prisma = new PrismaClient()
    try {
        const user = await prisma.user.findUnique({
            where: { email },
            select: { password: true },
        })
        const valid = !!user?.password && await bcrypt.compare(password, user.password)
        console.log(valid ? "Credenciales válidas." : "Credenciales inválidas.")
        if (!valid) process.exitCode = 1
    } finally {
        await prisma.$disconnect()
    }
}

main().catch(() => {
    console.error("Error al verificar las credenciales.")
    process.exitCode = 2
})
