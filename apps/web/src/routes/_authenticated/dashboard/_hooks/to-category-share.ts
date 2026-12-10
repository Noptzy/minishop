import { type TChartTip, toPercentages } from "@web/components/ui/charts"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCompactRupiah, formatRupiah } from "@web/utils"

export type TCategoryRow = {
	id: string
	name: string
	percentLabel: string
	revenueLabel: string
	tone: number
}

export type TCategoryShare = {
	values: number[]
	tips: TChartTip[]
	rows: TCategoryRow[]
	topName: string
	centerLabel: string
	isEmpty: boolean
}

export function toCategoryShare(dashboard: TDashboard): TCategoryShare {
	const values = dashboard.categories.map((category) => category.revenue)
	const percentages = toPercentages(values)
	const total = values.reduce((sum, value) => sum + value, 0)
	const top = [...dashboard.categories].sort((a, b) => b.revenue - a.revenue)[0]

	return {
		values,
		tips: dashboard.categories.map((category, index) => ({
			title: category.name,
			value: `${formatRupiah(category.revenue)} (${percentages[index] ?? 0}%)`,
		})),
		rows: dashboard.categories.map((category, index) => ({
			id: category.categoryId,
			name: category.name,
			percentLabel: `${percentages[index] ?? 0}%`,
			revenueLabel: formatRupiah(category.revenue),
			tone: index,
		})),
		topName: top?.name ?? "",
		centerLabel: formatCompactRupiah(total),
		isEmpty: total === 0,
	}
}
