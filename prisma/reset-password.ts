import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    const hashedPassword = await bcrypt.hash("123456", 10)

    const user = await prisma.user.update({
        where: { email: "organizador@copaunc.com" },
        data: {
            password: hashedPassword,
        },
    })

    console.log(`Contraseña actualizada para: ${user.email}`)
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
