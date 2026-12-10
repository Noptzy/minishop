import { m } from "@web/libs/paraglide"
import { presentSteps } from "@web/libs/tour/present-steps"
import type { TTour } from "@web/libs/tour/tour-types"
import { type Driver, driver } from "driver.js"

const POPOVER_CLASS = "minishop-tour"
const STAGE_PADDING_PX = 6
const STAGE_RADIUS_PX = 16

let active: Driver | undefined

export function stopTour(): void {
	active?.destroy()
	active = undefined
}

export function runTour(tour: TTour): boolean {
	stopTour()
	const steps = presentSteps(tour.steps)
	if (steps.length === 0) return false

	active = driver({
		showProgress: true,
		allowClose: true,
		smoothScroll: true,
		stagePadding: STAGE_PADDING_PX,
		stageRadius: STAGE_RADIUS_PX,
		popoverClass: POPOVER_CLASS,
		nextBtnText: m.tour_next(),
		prevBtnText: m.tour_prev(),
		doneBtnText: m.tour_done(),
		closeBtnLabel: m.tour_close(),
		progressText: m.tour_progress({ current: "{{current}}", total: "{{total}}" }),
		onDestroyed: () => {
			active = undefined
		},
		steps: steps.map((step) => ({
			element: step.target,
			popover: { title: step.title(), description: step.description(), side: step.side },
		})),
	})
	active.drive()
	return true
}
