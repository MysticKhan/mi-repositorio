import { getTodaysMatches } from "@/app/actions/fixtures"
import { AnimatedFixtureGrid } from "@/components/fixture/animated-fixture-grid"

export async function FixtureList() {
    const matches = await getTodaysMatches()

    return (
        <div className="w-full">
            <AnimatedFixtureGrid matches={matches} />
        </div>
    )
}
