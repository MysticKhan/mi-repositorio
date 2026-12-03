import { BracketNode } from "./bracket-node"

interface BracketMatchProps {
    id: string
    match: any // Using any to avoid duplicating the complex Match interface, or import it
    round: string
    className?: string
    onEdit?: (matchId: string) => void
    onDelete?: (matchId: string) => void
}

export function BracketMatch({ id, match, round, className, onEdit, onDelete }: BracketMatchProps) {
    return (
        <div id={id} className="relative z-10">
            <BracketNode
                match={match}
                round={round}
                className={className}
                onEdit={onEdit}
                onDelete={onDelete}
            />
        </div>
    )
}
