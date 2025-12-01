import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    const email = "organizador@copaunc.com"
    const password = "Organizador123"

    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) {
        console.log("❌ Usuario no encontrado en la base de datos.")
        return
    }

    console.log(`✅ Usuario encontrado: ${user.email}`)
    console.log(`   Rol: ${user.role}`)
    console.log(`   Hash almacenado: ${user.password}`)

    const isValid = await bcrypt.compare(password, user.password)
    console.log(`\n🔐 Verificación de contraseña: ${isValid ? "CORRECTA" : "INCORRECTA"}`)

    // Also test generating a new hash to see if it matches logic
    const newHash = await bcrypt.hash(password, 10)
    console.log(`   Nuevo hash generado (prueba): ${newHash}`)
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
