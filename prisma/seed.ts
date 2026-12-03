import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("🌱 Iniciando seed de la Copa UNC 2025 (Paraguay)...")

    // ============================================================================
    // 1. LIMPIAR BASE DE DATOS (Orden específico para evitar errores de llaves)
    // ============================================================================
    console.log("🗑️  Limpiando datos antiguos...")

    // Borramos primero los hijos (dependencias)
    await prisma.generalScoreLog.deleteMany()
    await prisma.individualResult.deleteMany()
    await prisma.match.deleteMany()

    // Borramos los catálogos padres
    await prisma.sport.deleteMany()
    await prisma.organization.deleteMany()
    await prisma.user.deleteMany()

    console.log("✅ Base de datos limpia.")

    // ============================================================================
    // 2. CREAR ORGANIZACIONES (Facultades, Carreras y Filiales)
    // ============================================================================
    console.log("🏛️  Creando Facultades y Carreras...")

    const organizations = await Promise.all([
        // --- FACULTADES (Compiten como bloque) ---
        prisma.organization.create({ data: { name: "Facultad de Ciencias Exactas y Tecnológicas", shortName: "FACET", type: "FACULTY", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Facultad de Medicina", shortName: "Medicina", type: "FACULTY", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Facultad de Odontología", shortName: "Odontología", type: "FACULTY", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Facultad de Humanidades y Cs. de la Educación", shortName: "Humanidades", type: "FACULTY", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Facultad de Ciencias Agrarias", shortName: "Agrarias", type: "FACULTY", totalPoints: 0 } }),

        // --- CARRERAS (De FCEA e Informática que compiten separadas) ---
        // CORREGIDO: Ingeniería Informática
        prisma.organization.create({ data: { name: "Ingeniería Informática", shortName: "Informática", type: "CAREER", totalPoints: 0 } }),

        prisma.organization.create({ data: { name: "Licenciatura en Contaduría Pública", shortName: "Contaduría", type: "CAREER", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Licenciatura en Administración", shortName: "Administración", type: "CAREER", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Ingeniería Comercial", shortName: "Comercial", type: "CAREER", totalPoints: 0 } }),

        // --- FILIALES (Compiten como unidad) ---
        prisma.organization.create({ data: { name: "Filial Horqueta", shortName: "Horqueta", type: "BRANCH", totalPoints: 0 } }),
        prisma.organization.create({ data: { name: "Filial Yby Yaú", shortName: "Yby Yaú", type: "BRANCH", totalPoints: 0 } }),
    ])

    console.log(`✅ ${organizations.length} organizaciones creadas.`)

    // ============================================================================
    // 3. CREAR DEPORTES (Según Art. 11 del Reglamento 2025)
    // ============================================================================
    console.log("🏆 Creando deportes oficiales...")

    const sportsData = [
        // --- COLECTIVOS (TEAM_MATCH) ---
        { name: "Futsal FIFA", type: "TEAM_MATCH", icon: "⚽" },
        { name: "Fútbol de Campo", type: "TEAM_MATCH", icon: "🏟️" },
        { name: "Handball", type: "TEAM_MATCH", icon: "🤾" },
        { name: "Voleibol", type: "TEAM_MATCH", icon: "🏐" },
        { name: "Básquetbol", type: "TEAM_MATCH", icon: "🏀" },

        // --- INDIVIDUALES (INDIVIDUAL_EVENT) ---
        { name: "Natación", type: "INDIVIDUAL_EVENT", icon: "🏊" },
        { name: "Ajedrez", type: "INDIVIDUAL_EVENT", icon: "♟️" },
        { name: "Tenis de Mesa", type: "INDIVIDUAL_EVENT", icon: "🏓" },
        // Separados según el reglamento PDF:
        { name: "Carrera 100 metros", type: "INDIVIDUAL_EVENT", icon: "🏃" },
        { name: "Salto Largo", type: "INDIVIDUAL_EVENT", icon: "👟" }
    ]

    for (const sport of sportsData) {
        await prisma.sport.create({
            data: {
                name: sport.name,
                // Usamos 'type' y los valores del ENUM que me confirmaste
                type: sport.type as any,
                // Descomenta la siguiente línea si agregaste el campo 'icon' a tu modelo Sport
                // icon: sport.icon 
            }
        })
    }

    console.log(`✅ ${sportsData.length} deportes creados.`)

    // ============================================================================
    // 4. CREAR USUARIOS ADMIN
    // ============================================================================
    console.log("👤 Creando usuarios administradores...")

    const hashedPassword = await bcrypt.hash("unc2025", 10)

    // Super Admin (Tú - Acceso Total)
    await prisma.user.create({
        data: {
            name: "Super Admin",
            email: "admin@unc.edu.py",
            password: hashedPassword,
            role: "SUPER_ADMIN"
        }
    })

    // Organizador (Ej: Mesa de Entrada - Solo carga resultados)
    await prisma.user.create({
        data: {
            name: "Mesa de Control",
            email: "mesa@unc.edu.py",
            password: hashedPassword,
            role: "ORGANIZER"
        }
    })

    console.log("✅ Usuarios creados.")

    // ============================================================================
    // RESUMEN FINAL
    // ============================================================================
    console.log("\n🎉 SEED COMPLETADO - COPA UNC 2025 🇵🇾")
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    console.log(`📊 Datos cargados:`)
    console.log(`   • Facultades/Carreras: ${organizations.length}`)
    console.log(`   • Deportes Oficiales:  ${sportsData.length}`)
    console.log(`   • Admin Principal:     admin@unc.edu.py`)
    console.log(`   • Contraseña:          unc2025`)
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
}

main()
    .catch((e) => {
        console.error("❌ Error fatal en el seed:", e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })