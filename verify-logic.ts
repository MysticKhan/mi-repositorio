import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    console.log("🧪 Verifying Results Logic...")

    // 1. Setup: Ensure clean state for the event
    console.log("🧹 Cleaning up old events...")
    await prisma.matchResult.deleteMany({
        where: { event: { title: "Final Futsal Masculino" } }
    })
    await prisma.fixtureEvent.deleteMany({
        where: { title: "Final Futsal Masculino" }
    })

    // Get Organizations and Sport
    const facet = await prisma.organization.findFirst({ where: { shortName: "FACET" } })
    const humanidades = await prisma.organization.findFirst({ where: { shortName: "Humanidades" } })
    const futsal = await prisma.sport.findUnique({ where: { name: "Futsal FIFA" } })

    if (!facet || !humanidades || !futsal) {
        console.error("❌ Missing prerequisites (Orgs or Sport)")
        return
    }

    // Create fresh event
    console.log("🆕 Creating fresh event with participants...")
    const event = await prisma.fixtureEvent.create({
        data: {
            title: "Final Futsal Masculino",
            sportId: futsal.id,
            date: new Date(),
            location: "Test Location",
            description: "Test Event",
            participants: {
                connect: [{ id: facet.id }, { id: humanidades.id }]
            }
        },
        include: { participants: true }
    })

    const [local, visitor] = event.participants
    console.log(`Event Created: ${event.title} (ID: ${event.id})`)
    console.log(`Participants: ${local.shortName} vs ${visitor.shortName}`)
    console.log(`Initial Points: ${local.shortName}=${local.totalPoints}, ${visitor.shortName}=${visitor.totalPoints}`)

    // 2. Simulate Match Result (Local Wins 3-1)
    const localScore = 3
    const visitorScore = 1
    let localPoints = 0
    let visitorPoints = 0

    if (localScore > visitorScore) {
        localPoints = 3
    } else if (visitorScore > localScore) {
        visitorPoints = 3
    } else {
        localPoints = 1
        visitorPoints = 1
    }

    console.log(`Result: ${localScore}-${visitorScore} (Points: ${localPoints}-${visitorPoints})`)

    // 3. Execute Transaction
    try {
        await prisma.$transaction([
            prisma.matchResult.create({
                data: {
                    eventId: event.id,
                    localTeamId: local.id,
                    visitorTeamId: visitor.id,
                    scoreLocal: localScore,
                    scoreVisitor: visitorScore,
                    localPoints,
                    visitorPoints,
                },
            }),
            prisma.organization.update({
                where: { id: local.id },
                data: { totalPoints: { increment: localPoints } },
            }),
            prisma.organization.update({
                where: { id: visitor.id },
                data: { totalPoints: { increment: visitorPoints } },
            }),
        ])
        console.log("✅ Transaction successful")
    } catch (e) {
        console.error("❌ Transaction failed:", e)
        return
    }

    // 4. Verify Points Updated
    const updatedLocal = await prisma.organization.findUnique({ where: { id: local.id } })
    const updatedVisitor = await prisma.organization.findUnique({ where: { id: visitor.id } })

    console.log(`Updated Points: ${updatedLocal?.shortName}=${updatedLocal?.totalPoints}, ${updatedVisitor?.shortName}=${updatedVisitor?.totalPoints}`)

    if (updatedLocal?.totalPoints === local.totalPoints + localPoints) {
        console.log("✅ Local points updated correctly")
    } else {
        console.error("❌ Local points incorrect")
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
