
import { createIndividualResult } from "./app/actions/results"
import prisma from "./lib/prisma"

async function verifyConstraints() {
    console.log("🧪 Verifying Individual Result Constraints...")

    // 1. Setup: Create a test event and organization
    const sport = await prisma.sport.upsert({
        where: { name: "Test Sport Individual" },
        update: {},
        create: { name: "Test Sport Individual", type: "INDIVIDUAL_EVENT" }
    })

    const org = await prisma.organization.upsert({
        where: { name: "Test Org" },
        update: {},
        create: { name: "Test Org", type: "FACULTY" }
    })

    const event = await prisma.fixtureEvent.create({
        data: {
            title: "Test Event Constraints",
            sportId: sport.id,
            date: new Date(),
            location: "Test Location"
        }
    })

    console.log(`🆕 Created test event: ${event.id}`)

    // 2. Add 1st Place
    console.log("👉 Attempting to add 1st place...")
    const res1 = await createIndividualResult({
        eventId: event.id,
        organizationId: org.id,
        athleteName: "Athlete 1",
        position: 1,
        points: 100
    })
    console.log("Result 1:", res1.success ? "✅ Success" : "❌ Failed")

    // 3. Try to add 1st Place AGAIN (Should Fail)
    console.log("👉 Attempting to add duplicate 1st place...")
    const resDuplicate = await createIndividualResult({
        eventId: event.id,
        organizationId: org.id,
        athleteName: "Athlete Duplicate",
        position: 1,
        points: 100
    })
    console.log("Duplicate Result:", !resDuplicate.success ? "✅ Correctly Failed" : "❌ Unexpected Success", resDuplicate.error)

    // 4. Add 2nd Place
    console.log("👉 Attempting to add 2nd place...")
    const res2 = await createIndividualResult({
        eventId: event.id,
        organizationId: org.id,
        athleteName: "Athlete 2",
        position: 2,
        points: 50
    })
    console.log("Result 2:", res2.success ? "✅ Success" : "❌ Failed")

    // 5. Add 3rd Place
    console.log("👉 Attempting to add 3rd place...")
    const res3 = await createIndividualResult({
        eventId: event.id,
        organizationId: org.id,
        athleteName: "Athlete 3",
        position: 3,
        points: 25
    })
    console.log("Result 3:", res3.success ? "✅ Success" : "❌ Failed")

    // 6. Try to add 4th Result (Should Fail because podium is full)
    console.log("👉 Attempting to add 4th result (Podium Full)...")
    const resFull = await createIndividualResult({
        eventId: event.id,
        organizationId: org.id,
        athleteName: "Athlete 4",
        position: 4,
        points: 10
    })
    console.log("Full Podium Result:", !resFull.success ? "✅ Correctly Failed" : "❌ Unexpected Success", resFull.error)

    // Cleanup
    await prisma.fixtureEvent.delete({ where: { id: event.id } })
    console.log("🧹 Cleanup done")
}

verifyConstraints()
