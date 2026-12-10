import type { TBarListRow } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { toCategoryTones } from "@web/routes/_authenticated/dashboard/_hooks/to-category-tones"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCompactRupiah, formatNumber } from "@web/utils"

export type TTopProducts = {
	byRevenue: TBarListRow[]
	byUnits: TBarListRow[]
	leaderName: string
	isEmpty: boolean
}

export function toTopProducts(dashboard: TDashboard): TTopProducts {
	const tones = toCategoryTones(dashboard)
	const rows = (mode: "revenue" | "units"): TBarListRow[] =>
		[...dashboard.topProducts]
			.sort((a, b) => (mode === "units" ? b.quantity - a.quantity : b.revenue - a.revenue))
			.map((product) => ({
				id: product.productId,
				label: product.name,
				caption: tones.nameOf(product.categoryId),
				value: mode === "units" ? product.quantity : product.revenue,
				valueLabel:
					mode === "units"
						? m.dashboard_top_units({ count: formatNumber(product.quantity) })
						: formatCompactRupiah(product.revenue),
				tone: tones.toneOf(product.categoryId),
				imageUrl: product.imageUrl,
			}))
	const byRevenue = rows("revenue")

	return {
		byRevenue,
		byUnits: rows("units"),
		leaderName: byRevenue[0]?.label ?? "",
		isEmpty: dashboard.topProducts.length === 0,
	}
}
