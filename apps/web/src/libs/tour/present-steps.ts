import type { TTourStep } from "@web/libs/tour/tour-types"

export function presentSteps(steps: TTourStep[], root: ParentNode = document): TTourStep[] {
	return steps.filter((step) => root.querySelector(step.target) !== null)
}
