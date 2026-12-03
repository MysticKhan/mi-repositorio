import { useState, useEffect, useCallback } from "react"

interface Point {
    x: number
    y: number
}

interface Connection {
    from: string
    to: string
    color?: string
}

export function useBracketCoordinates(connections: Connection[]) {
    const [paths, setPaths] = useState<{ d: string; color?: string }[]>([])

    const calculatePaths = useCallback(() => {
        const newPaths: { d: string; color?: string }[] = []

        // Find the container for relative positioning
        const container = document.querySelector('.bracket-container')
        if (!container) return

        const containerRect = container.getBoundingClientRect()

        connections.forEach(({ from, to, color }) => {
            const fromEl = document.getElementById(from)
            const toEl = document.getElementById(to)

            if (fromEl && toEl) {
                // Try to find specific connection points (anchors)
                const startAnchor = fromEl.querySelector('[data-connection-point="right"]')
                const endAnchor = toEl.querySelector('[data-connection-point="left"]')

                const startRect = startAnchor ? startAnchor.getBoundingClientRect() : fromEl.getBoundingClientRect()
                const endRect = endAnchor ? endAnchor.getBoundingClientRect() : toEl.getBoundingClientRect()

                // Calculate coordinates relative to the bracket container
                // This works because the SVG is absolute inset-0 within this container
                const start: Point = {
                    x: (startAnchor ? startRect.left + startRect.width / 2 : startRect.right) - containerRect.left,
                    y: startRect.top + startRect.height / 2 - containerRect.top
                }

                const end: Point = {
                    x: (endAnchor ? endRect.left + endRect.width / 2 : endRect.left) - containerRect.left,
                    y: endRect.top + endRect.height / 2 - containerRect.top
                }

                // Calculate Bezier Control Points
                const deltaX = end.x - start.x

                // Use a curvature factor that looks good for brackets (50% of the distance)
                const curvature = 0.5

                // Control points create an "S" curve:
                // CP1 pulls horizontally from start
                // CP2 pulls horizontally from end (backwards)
                const cp1: Point = { x: start.x + deltaX * curvature, y: start.y }
                const cp2: Point = { x: end.x - deltaX * curvature, y: end.y }

                const path = `M ${start.x} ${start.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${end.x} ${end.y}`
                newPaths.push({ d: path, color })
            }
        })

        setPaths(newPaths)
    }, [connections])

    useEffect(() => {
        // Initial calculation
        // Small delay to ensure DOM is fully rendered
        const timer = setTimeout(calculatePaths, 100)

        // Recalculate on resize
        window.addEventListener("resize", calculatePaths)
        window.addEventListener("scroll", calculatePaths, true) // Capture scroll events

        // Observer for DOM changes/resizes within the bracket
        const container = document.querySelector('.bracket-container')
        let resizeObserver: ResizeObserver | null = null

        if (container) {
            resizeObserver = new ResizeObserver(() => {
                calculatePaths()
            })
            resizeObserver.observe(container)

            // Also observe children to detect content changes
            Array.from(container.children).forEach(child => {
                resizeObserver?.observe(child)
            })
        }

        return () => {
            clearTimeout(timer)
            window.removeEventListener("resize", calculatePaths)
            window.removeEventListener("scroll", calculatePaths, true)
            if (resizeObserver) resizeObserver.disconnect()
        }
    }, [calculatePaths])

    return paths
}
