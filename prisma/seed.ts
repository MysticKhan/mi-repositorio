import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("🌱 Iniciando seed de la base de datos Copa UNC...")

    // 1. Crear usuario admin original (opcional, mantenemos por compatibilidad)
    console.log("👤 Creando usuario administrador legacy...")
    const hashedPassword = await bcrypt.hash("admin123", 10)

    const admin = await prisma.user.upsert({
        where: { email: "admin@copaunc.com" },
        update: {},
        create: {
            email: "admin@copaunc.com",
            name: "Administrador Copa UNC",
            password: hashedPassword,
            role: "ADMIN",
        },
    })
    console.log(`✓ Usuario admin creado: ${admin.email}`)

    // 2. Crear Organizaciones
    console.log("\n🏛️  Creando organizaciones...")

    const organizations = [
        // Bloque 1: Facultades Unificadas
        { name: "Facultad de Ciencias Exactas y Tecnología", shortName: "FACET", type: "FACULTY" },
        { name: "Facultad de Humanidades", shortName: "Humanidades", type: "FACULTY" },
        { name: "Facultad de Medicina", shortName: "Medicina", type: "FACULTY" },
        { name: "Facultad de Ciencias Agrarias", shortName: "Agrarias", type: "FACULTY" },
        { name: "Facultad de Odontología", shortName: "Odontología", type: "FACULTY" },

        // Bloque 2: Carreras Independientes (FCEA separado)
        { name: "Carrera de Contaduría Pública", shortName: "Contaduría", type: "CAREER" },
        { name: "Carrera de Administración", shortName: "Administración", type: "CAREER" },
        { name: "Carrera de Comercio Exterior", shortName: "Comercial", type: "CAREER" },
        { name: "Carrera de Informática", shortName: "Informática", type: "CAREER" },

        // Bloque 3: Filiales
        { name: "Filial Horqueta", shortName: "Horqueta", type: "BRANCH" },
        { name: "Filial Yby Yaú", shortName: "Yby Yaú", type: "BRANCH" },
    ]

    for (const org of organizations) {
        const created = await prisma.organization.upsert({
            where: { name: org.name },
            update: {},
            create: {
                name: org.name,
                shortName: org.shortName,
                type: org.type as "FACULTY" | "CAREER" | "BRANCH",
                totalPoints: 0,
            },
        })
        console.log(`  ✓ ${created.shortName}`)
    }

    // 3. Crear Deportes
    console.log("\n⚽ Creando deportes...")

    const sports = [
        // Deportes de Equipo
        { name: "Futsal FIFA", type: "TEAM_MATCH", icon: "football" },
        { name: "Volley", type: "TEAM_MATCH", icon: "volleyball" },
        { name: "Handball", type: "TEAM_MATCH", icon: "handball" },

        // Deportes Individuales
        { name: "Natación", type: "INDIVIDUAL_EVENT", icon: "waves" },
        { name: "Ajedrez", type: "INDIVIDUAL_EVENT", icon: "chess" },
        { name: "Ping Pong", type: "INDIVIDUAL_EVENT", icon: "pingpong" },
        { name: "Carrera 100 metros", type: "INDIVIDUAL_EVENT", icon: "running" },
        { name: "Salto Largo", type: "INDIVIDUAL_EVENT", icon: "jump" },
    ]

    for (const sport of sports) {
        const created = await prisma.sport.upsert({
            where: { name: sport.name },
            update: {},
            create: {
                name: sport.name,
                type: sport.type as "TEAM_MATCH" | "INDIVIDUAL_EVENT",
                icon: sport.icon,
                description: `Competencia de ${sport.name}`,
            },
        })
        console.log(`  ✓ ${created.name} (${sport.type})`)
    }

    // 4. Crear algunos partidos de ejemplo
    console.log("\n📅 Creando partidos de ejemplo...")

    const futsal = await prisma.sport.findUnique({ where: { name: "Futsal FIFA" } })
    const natacion = await prisma.sport.findUnique({ where: { name: "Natación" } })

    if (futsal) {
        const facet = await prisma.organization.findUnique({ where: { name: "Facultad de Ciencias Exactas y Tecnología" } })
        const humanidades = await prisma.organization.findUnique({ where: { name: "Facultad de Humanidades" } })

        if (facet && humanidades) {
            const match1 = await prisma.match.create({
                data: {
                    sportId: futsal.id,
                    date: new Date("2024-09-20T14:00:00"),
                    location: "Polideportivo UNC",
                    groupName: "A",
                    stage: "GROUP_STAGE",
                    status: "PENDING",
                    homeTeamId: facet.id,
                    visitorTeamId: humanidades.id,
                },
            })
            console.log(`  ✓ Partido: ${facet.shortName} vs ${humanidades.shortName}`)
        }
    }

    if (natacion) {
        const match2 = await prisma.match.create({
            data: {
                sportId: natacion.id,
                date: new Date("2024-09-21T10:00:00"),
                location: "Piscina Olímpica",
                groupName: "Individual",
                stage: "GROUP_STAGE",
                status: "PENDING",
                homeTeamId: null,
                visitorTeamId: null,
            },
        })
        console.log(`  ✓ Evento Individual: Natación`)
    }

    console.log("\n👤 Creando usuario administrador...")
    const superHashedPassword = await bcrypt.hash("admin123", 10)

    const existingAdmin = await prisma.user.findUnique({
        where: { email: "admin@unc.edu.py" },
    })

    if (!existingAdmin) {
        await prisma.user.create({
            data: {
                name: "Super Admin",
                email: "admin@unc.edu.py",
                password: superHashedPassword,
                role: "SUPER_ADMIN",
            },
        })
        console.log("  ✓ Admin creado: admin@unc.edu.py / admin123")
    } else {
        console.log("  ✓ Admin ya existe")
    }

    console.log("\n✅ Seed completado exitosamente!")
}

main()
    .catch((e) => {
        console.error("❌ Error en seed:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
