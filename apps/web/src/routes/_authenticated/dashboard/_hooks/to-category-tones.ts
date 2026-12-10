import { NEUTRAL_TONE } from "@web/components/ui/charts"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"

export type TCategoryTones = {
	toneOf: (categoryId: string) => number
	nameOf: (categoryId: string) => string
}

export function toCategoryTones(dashboard: TDashboard): TCategoryTones {
	const tones = new Map(dashboard.categories.map((category, index) => [category.categoryId, index]))
	const names = new Map(
		dashboard.categories.map((category) => [category.categoryId, category.name]),
	)

	return {
		toneOf: (categoryId) => tones.get(categoryId) ?? NEUTRAL_TONE,
		nameOf: (categoryId) => names.get(categoryId) ?? "",
	}
}
