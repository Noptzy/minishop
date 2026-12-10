import { toPercentages } from "@web/components/ui/charts"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCompactRupiah, formatRupiah } from "@web/utils"

export type TCategoryRow = {
	id: string
	name: string
	percentLabel: string
	revenueLabel: string
	colorIndex: number
}

export type TCategoryShare = {
	values: number[]
	rows: TCategoryRow[]
	centerLabel: string
	isEmpty: boolean
}

export function toCategoryShare(dashboard: TDashboard): TCategoryShare {
	const values = dashboard.categories.map((category) => category.revenue)
	const percentages = toPercentages(values)
	const total = values.reduce((sum, value) => sum + value, 0)

	return {
		values,
		rows: dashboard.categories.map((category, index) => ({
			id: category.categoryId,
			name: category.name,
			percentLabel: `${percentages[index] ?? 0}%`,
			revenueLabel: formatRupiah(category.revenue),
			colorIndex: index,
		})),
		centerLabel: formatCompactRupiah(total),
		isEmpty: dashboard.categories.length === 0,
	}
}
