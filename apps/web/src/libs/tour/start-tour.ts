import { runTour } from "@web/libs/tour/run-tour"
import type { TTour } from "@web/libs/tour/tour-types"
import { waitForElement } from "@web/libs/tour/wait-for-element"

const SETTLE_MS = 220
const READY_TIMEOUT_MS = 3000

type TStartTourDeps = {
	currentPath: string
	goTo: (path: string) => void
}

function settle(): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, SETTLE_MS))
}

export async function startTour(tour: TTour, deps: TStartTourDeps): Promise<boolean> {
	if (deps.currentPath !== tour.route) deps.goTo(tour.route)

	await settle()
	const ready = await Promise.all(
		tour.steps.map((step) => waitForElement(step.target, READY_TIMEOUT_MS)),
	)

	return ready.some(Boolean) && runTour(tour)
}
